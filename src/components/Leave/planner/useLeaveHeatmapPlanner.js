import { useState, useMemo, useEffect } from "react";
import {
  eachMonthOfInterval,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfYear,
  endOfYear,
  startOfDay,
  isBefore,
  addDays,
  format,
  getDay,
  isWeekend,
} from "date-fns";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { leaveApi } from "@/api";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";
import { useDepartments } from "@/hooks/useDepartmentsQuery";
import { getNormalizedRole, isManager as isManagerRole } from "@/lib/roleUtils";
import { extractErrorMessage } from "@/lib/utils";

const NON_PLANNABLE_KEYWORDS = [
  "sick",
  "medical",
  "maternity",
  "paternity",
  "bereavement",
  "compassionate",
  "unpaid",
];

function findPlannableBalance(balances = []) {
  const preferred = balances.find((b) => {
    const name = (b.leaveTypeId?.name || "").toLowerCase();
    const code = (b.leaveTypeId?.code || "").toLowerCase();
    return (
      name.includes("annual") ||
      code === "annual" ||
      name.includes("vacation") ||
      code === "vacation" ||
      name.includes("pto") ||
      code === "pto"
    );
  });
  if (preferred) return preferred;

  const plannable = balances.filter((b) => {
    const text = `${b.leaveTypeId?.name || ""} ${b.leaveTypeId?.code || ""}`.toLowerCase();
    return !NON_PLANNABLE_KEYWORDS.some((kw) => text.includes(kw));
  });

  return plannable.find((b) => (b.remaining ?? 0) > 0) || plannable[0] || null;
}

function groupDatesIntoRanges(sortedDates = []) {
  if (!sortedDates.length) return [];
  const sorted = [...sortedDates].sort();
  const ranges = [];
  let start = sorted[0];
  let prev = sorted[0];
  let dates = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const curr = sorted[i];
    const nextExpected = format(addDays(new Date(`${prev}T00:00:00`), 1), "yyyy-MM-dd");
    if (curr === nextExpected) {
      prev = curr;
      dates.push(curr);
    } else {
      ranges.push({ start, end: prev, dates });
      start = curr;
      prev = curr;
      dates = [curr];
    }
  }
  ranges.push({ start, end: prev, dates });
  return ranges;
}

export function useLeaveHeatmapPlanner(selectedYear) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const role = getNormalizedRole(user);
  const isOrgAdmin = role === "SUPER_ADMIN" || role === "HR_ADMIN";
  const canViewTeam = isOrgAdmin || isManagerRole(user);
  const isSuperAdminUser = role === "SUPER_ADMIN";

  const [selectedDates, setSelectedDates] = useState([]);
  const [viewMode, setViewMode] = useState(canViewTeam ? "team" : "personal");
  const [rangeStart, setRangeStart] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");

  const todayStart = useMemo(() => startOfDay(new Date()), []);
  const todayStr = useMemo(() => format(todayStart, "yyyy-MM-dd"), [todayStart]);

  const months = useMemo(() => {
    const yearStart = startOfYear(new Date(selectedYear, 0, 1));
    const yearEnd = endOfYear(new Date(selectedYear, 11, 31));
    return eachMonthOfInterval({ start: yearStart, end: yearEnd }).map((monthStart) => {
      const monthEnd = endOfMonth(monthStart);
      const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
      const prefix = Array.from({ length: getDay(monthStart) }).map(() => null);
      return { monthStart, days, prefix };
    });
  }, [selectedYear]);

  const { data: holidays } = useQuery({
    queryKey: ["leave-holidays"],
    queryFn: async () => {
      const res = await leaveApi.getPublicHolidays();
      return Array.isArray(res) ? res : res?.data || [];
    },
  });

  const holidayMap = useMemo(() => {
    const map = new Map();
    (holidays || []).forEach((h) => {
      if (!h.date) return;
      const dateStr =
        typeof h.date === "string" && h.date.includes("T")
          ? h.date.split("T")[0]
          : format(new Date(h.date), "yyyy-MM-dd");
      map.set(dateStr, h.name);
    });
    return map;
  }, [holidays]);

  const { data: myPlan, isLoading: myPlanLoading, isError: myPlanError } = useQuery({
    queryKey: ["leave-plan-my", selectedYear],
    queryFn: () => leaveApi.getMyLeavePlan(selectedYear),
    enabled: !isSuperAdminUser,
  });

  const { data: balanceData } = useQuery({
    queryKey: ["leave-balance-my", selectedYear],
    queryFn: () => leaveApi.getMyBalance(selectedYear),
    enabled: !isSuperAdminUser,
  });

  const plannableBalance = useMemo(() => {
    return findPlannableBalance(balanceData?.balances || []);
  }, [balanceData]);

  const plannableLeaveTypeName = plannableBalance?.leaveTypeId?.name || null;

  const availableAnnualDays = useMemo(() => {
    if (!plannableBalance) return null;
    const allocated = (plannableBalance.allocated ?? 0) + (plannableBalance.carryOver ?? 0);
    const used = plannableBalance.used ?? 0;
    const pending = plannableBalance.pending ?? 0;
    const planPendingAdjustment = myPlan?.status === "PENDING" ? myPlan.plannedDates?.length || 0 : 0;
    const fullYearRemaining = allocated - used - pending;
    const baseRemaining =
      allocated > 0 ? fullYearRemaining : (plannableBalance.remaining ?? 0);
    return Math.max(0, baseRemaining + planPendingAdjustment);
  }, [plannableBalance, myPlan]);

  const departmentId = selectedDepartment === "all" ? undefined : selectedDepartment;
  const { data: departments } = useDepartments({ enabled: isOrgAdmin });
  const selectedDepartmentInfo = departments?.find((d) => d.id === selectedDepartment);

  const { data: teamPlans, isLoading: teamPlansLoading, isError: teamPlansError } = useQuery({
    queryKey: ["leave-plans-team", selectedYear, departmentId || null],
    queryFn: async () => {
      const res = await leaveApi.getTeamLeavePlans(selectedYear, departmentId);
      return Array.isArray(res) ? res : res?.data || [];
    },
    enabled: canViewTeam,
  });

  const { data: approvedLeaves, isLoading: approvedLeavesLoading, isError: approvedLeavesError } = useQuery({
    queryKey: ["leave-calendar", selectedYear, departmentId || null],
    queryFn: async () => {
      const res = await leaveApi.getLeaveCalendar(selectedYear, departmentId);
      return Array.isArray(res) ? res : res?.data || [];
    },
  });

  const teamDateData = useMemo(() => {
    const counts = {};
    const details = {};
    const addDetail = (date, name, type) => {
      if (!details[date]) details[date] = [];
      if (!details[date].some((d) => d.name === name && d.type === type)) {
        details[date].push({ name, type });
      }
    };

    (teamPlans || []).forEach((plan) => {
      (plan.plannedDates || []).forEach((date) => {
        addDetail(date, plan.employeeId?.fullName || "Employee", "Planned");
      });
    });

    (approvedLeaves || []).forEach((leave) => {
      try {
        const days = eachDayOfInterval({ start: new Date(leave.startDate), end: new Date(leave.endDate) });
        days.forEach((d) => {
          const dateStr = format(d, "yyyy-MM-dd");
          if (!isWeekend(d) && !holidayMap.has(dateStr)) {
            addDetail(dateStr, leave.employeeId?.fullName || "Employee", "Approved");
          }
        });
      } catch {
        // skip invalid leave date intervals
      }
    });

    for (const [date, info] of Object.entries(details)) {
      counts[date] = new Set(info.map((i) => i.name)).size;
    }
    return { counts, details };
  }, [teamPlans, approvedLeaves, holidayMap]);

  const capacityLimit = selectedDepartmentInfo?.maxConcurrentLeave;
  const isOverCapacity = (dateStr) => Boolean(capacityLimit) && (teamDateData.counts[dateStr] || 0) > capacityLimit;

  useEffect(() => {
    setSelectedDates(myPlan?.plannedDates ? myPlan.plannedDates : []);
  }, [myPlan, selectedYear]);

  const submitMutation = useMutation({
    mutationFn: (dates) => leaveApi.submitLeavePlan(selectedYear, dates),
    onSuccess: () => {
      toast.success("Leave plan submitted for approval.");
      queryClient.invalidateQueries({ queryKey: ["leave-plan-my", selectedYear] });
      queryClient.invalidateQueries({ queryKey: ["leave-plans-team"] });
      queryClient.invalidateQueries({ queryKey: ["leave-balance-my", selectedYear] });
      queryClient.invalidateQueries({ queryKey: ["leave-requests"] });
      queryClient.invalidateQueries({ queryKey: ["pendingApprovals"] });
      queryClient.invalidateQueries({ queryKey: ["pendingApprovalsCount"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err) => toast.error(extractErrorMessage(err, "Failed to submit plan")),
  });

  const isPastDay = (day) => isBefore(startOfDay(day), todayStart);
  const isSelectableDay = (day) => !isWeekend(day) && !holidayMap.has(format(day, "yyyy-MM-dd"));

  const handleDayClick = (day) => {
    if (!day || viewMode === "team" || myPlan?.status === "APPROVED") return;
    if (!isSelectableDay(day)) return;
    if (isPastDay(day)) {
      toast.error("You cannot plan leave on past dates.");
      return;
    }

    const dateStr = format(day, "yyyy-MM-dd");
    const isAlreadySelected = selectedDates.includes(dateStr);
    if (!isAlreadySelected && availableAnnualDays !== null && selectedDates.length >= availableAnnualDays) {
      toast.error(`Maximum available annual leave is ${availableAnnualDays} days.`);
      return;
    }

    setSelectedDates((prev) =>
      prev.includes(dateStr) ? prev.filter((d) => d !== dateStr) : [...prev, dateStr].sort()
    );
  };

  const handleAddRange = () => {
    if (!rangeStart || !rangeEnd) return;
    const start = new Date(`${rangeStart}T00:00:00`);
    const end = new Date(`${rangeEnd}T00:00:00`);
    if (start > end) return toast.error("Start date must be before end date.");
    if (isPastDay(start)) return toast.error("Range cannot start in the past.");

    const newDates = eachDayOfInterval({ start, end })
      .filter(isSelectableDay)
      .map((d) => format(d, "yyyy-MM-dd"));
    const datesToAdd = newDates.filter((d) => !selectedDates.includes(d));

    if (availableAnnualDays !== null && selectedDates.length + datesToAdd.length > availableAnnualDays) {
      return toast.error(`Adding these dates exceeds your ${availableAnnualDays}-day allowance.`);
    }

    setSelectedDates((prev) => Array.from(new Set([...prev, ...newDates])).sort());
    setRangeStart("");
    setRangeEnd("");
    toast.success(`Added ${datesToAdd.length} day${datesToAdd.length === 1 ? "" : "s"} to plan.`);
  };

  const removeRange = (datesToRemove) => {
    const toRemove = new Set(datesToRemove);
    setSelectedDates((prev) => prev.filter((d) => !toRemove.has(d)));
  };

  const plannedRanges = useMemo(() => groupDatesIntoRanges(selectedDates), [selectedDates]);

  return {
    isOrgAdmin, canViewTeam, isSuperAdminUser,
    months, holidayMap, todayStr, isPastDay,
    viewMode, setViewMode,
    selectedDepartment, setSelectedDepartment, departments,
    selectedDates, setSelectedDates, plannedRanges, removeRange,
    rangeStart, setRangeStart, rangeEnd, setRangeEnd,
    myPlan, availableAnnualDays, plannableLeaveTypeName,
    teamDateData, capacityLimit, isOverCapacity,
    isInitialLoading: myPlanLoading || (canViewTeam && teamPlansLoading) || approvedLeavesLoading,
    hasLoadError: myPlanError || teamPlansError || approvedLeavesError,
    isSubmitting: submitMutation.isPending,
    submitPlan: () => submitMutation.mutate(selectedDates),
    handleDayClick, handleAddRange,
  };
}
