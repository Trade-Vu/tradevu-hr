import { useState, useEffect, useMemo } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useMutation, useQuery } from "@tanstack/react-query";
import { leaveApi } from "@/api";
import { extractErrorMessage } from "@/lib/utils";
import { calculateWorkingDays } from "@/lib/leaveDays";
import { uploadToCloudinary } from "@/utils/cloudinary";
import {
  findApplicantEmployee,
  filterApplicableLeaveTypes,
  buildLeaveRequestPayload,
  getEmployeeAllocatedLeaveDays,
  normalizeBalanceList,
  resolveDepartmentAndColleagues,
  isSupportingDocRequired,
} from "./leaveEligibilityUtils";

export function useLeaveOverviewForm({
  isOpen = true,
  user,
  isAdmin = false,
  isPastLeave = false,
  initialValues = null,
  employees = [],
  leaveTypes = [],
  leaveBalances = [],
  publicHolidays = [],
  onClose,
  onSuccess,
}) {
  const [uploadingFile, setUploadingFile] = useState(false);
  const [formData, setFormData] = useState({
    employee_email: user?.email || "",
    leave_type: "",
    start_date: "",
    end_date: "",
    reason: "",
    total_days: 0,
    attachment_url: "",
    handover_note: "",
    handover_note_url: "",
    relief_officer_id: "",
    isHalfDay: false,
    useMultipleDates: false,
    selectedDates: [],
  });

  useEffect(() => {
    if (user && !formData.employee_email) {
      setFormData((prev) => ({ ...prev, employee_email: user.email }));
    }
  }, [user]);

  // Determine current applicant employee object
  const applicantEmployee = useMemo(() => {
    const targetEmail = isAdmin && formData.employee_email ? formData.employee_email : user?.email;
    return findApplicantEmployee(employees, targetEmail, user);
  }, [isAdmin, formData.employee_email, user, employees]);

  const applicantEmployeeId = applicantEmployee?._id || applicantEmployee?.id;

  const isValidCalendarDate = (val) =>
    typeof val === "string" && /^(19|20)\d{2}-\d{2}-\d{2}$/.test(val);

  const selectedStartDate = formData.useMultipleDates
    ? formData.selectedDates?.[0] || ""
    : formData.start_date || "";
  const hasValidStartDate = isValidCalendarDate(selectedStartDate);
  const targetYear = hasValidStartDate
    ? Number(selectedStartDate.slice(0, 4))
    : new Date().getFullYear();
  const asOfDate = !isPastLeave && hasValidStartDate ? selectedStartDate : undefined;

  // Query applicant employee's balances (projected as of startDate for future-dated earned leave)
  const { data: targetApplicantBalances = [], isLoading: isLoadingApplicantBalances } = useQuery({
    queryKey: ['leave-balances', applicantEmployeeId, targetYear, asOfDate || 'today'],
    queryFn: async () => {
      if (!applicantEmployeeId) return [];
      const res = await leaveApi.getBalances(applicantEmployeeId, targetYear, asOfDate);
      return normalizeBalanceList(res);
    },
    enabled: Boolean(isOpen && applicantEmployeeId),
  });

  const effectiveBalances = useMemo(() => {
    if (targetApplicantBalances?.length > 0) return targetApplicantBalances;
    if (!isAdmin && Array.isArray(leaveBalances) && leaveBalances.length > 0) return leaveBalances;
    return targetApplicantBalances || [];
  }, [targetApplicantBalances, leaveBalances, isAdmin]);

  // Dynamically filter leave types applicable to applicant's employee class & type
  const availableLeaveTypes = useMemo(() => {
    return filterApplicableLeaveTypes(leaveTypes, applicantEmployee);
  }, [leaveTypes, applicantEmployee]);

  // Select first available leave type if current is empty or not in available list
  useEffect(() => {
    if (availableLeaveTypes.length > 0) {
      const isValidCurrent = availableLeaveTypes.some((t) => (t.id || t._id) === formData.leave_type);
      if (!formData.leave_type || !isValidCurrent) {
        setFormData((prev) => ({ ...prev, leave_type: availableLeaveTypes[0].id || availableLeaveTypes[0]._id }));
      }
    }
  }, [availableLeaveTypes]);

  const selectedLeaveTypeObj = useMemo(() => {
    return leaveTypes.find((t) => (t.id || t._id) === formData.leave_type);
  }, [leaveTypes, formData.leave_type]);

  const selectedBalance = useMemo(() => {
    if (!formData.leave_type || !effectiveBalances.length) return null;
    return (
      effectiveBalances.find((b) => {
        const balanceTypeId =
          typeof b.leaveTypeId === "object" && b.leaveTypeId !== null
            ? b.leaveTypeId._id || b.leaveTypeId.id
            : b.leaveTypeId;
        return String(balanceTypeId) === String(formData.leave_type);
      }) || null
    );
  }, [effectiveBalances, formData.leave_type]);

  const applicantAllocatedDays = useMemo(() => {
    if (!selectedLeaveTypeObj) return 0;
    return getEmployeeAllocatedLeaveDays(selectedLeaveTypeObj, applicantEmployee);
  }, [selectedLeaveTypeObj, applicantEmployee]);

  const maxAllowedDays = useMemo(() => {
    if (isLoadingApplicantBalances && !selectedBalance) return null;

    const balanceAvailable =
      typeof selectedBalance?.available === "number"
        ? selectedBalance.available
        : typeof selectedBalance?.remaining === "number"
        ? selectedBalance.remaining
        : null;

    if (balanceAvailable !== null) {
      return Math.max(0, balanceAvailable);
    }

    return null;
  }, [selectedBalance, isLoadingApplicantBalances]);

  const exceedsBalance = useMemo(() => {
    if (applicantAllocatedDays === 0) return true;
    return maxAllowedDays !== null && formData.total_days > maxAllowedDays;
  }, [maxAllowedDays, formData.total_days, applicantAllocatedDays]);

  const noticeDays = !isPastLeave && (selectedLeaveTypeObj?.hasNoticePeriod || (selectedLeaveTypeObj?.noticePeriodDays > 0) || (selectedLeaveTypeObj?.noticeDaysRequired > 0))
    ? (selectedLeaveTypeObj.noticePeriodDays || selectedLeaveTypeObj.noticeDaysRequired || 0)
    : 0;
  const hasNoticePeriod = noticeDays > 0;

  const minAllowedDate = useMemo(() => {
    if (isPastLeave) return undefined;
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + noticeDays);
    return format(target, "yyyy-MM-dd");
  }, [isPastLeave, noticeDays]);

  const calculateDays = (start, end) => calculateWorkingDays(start, end, publicHolidays);

  // Pre-fill form when launched from Leave Planner ("Request Leave")
  useEffect(() => {
    if (!isOpen || !initialValues?.startDate) return;
    const startVal = initialValues.startDate;
    const endVal = initialValues.endDate || initialValues.startDate;
    const days = calculateDays(startVal, endVal);
    setFormData((prev) => ({
      ...prev,
      leave_type: initialValues.leaveTypeId || prev.leave_type,
      useMultipleDates: false,
      isHalfDay: false,
      start_date: startVal,
      end_date: endVal,
      selectedDates: [],
      total_days: days,
    }));
  }, [isOpen, initialValues]);

  const noticeViolationWarning = useMemo(() => {
    if (isPastLeave || !minAllowedDate) return null;
    if (formData.useMultipleDates) {
      if (!noticeDays) return null;
      const badDate = (formData.selectedDates || []).find((d) => isValidCalendarDate(d) && d < minAllowedDate);
      if (badDate) {
        return `${badDate} is within the required ${noticeDays}-day notice period (earliest allowed: ${minAllowedDate}).`;
      }
      return null;
    }
    if (isValidCalendarDate(formData.start_date) && formData.start_date < minAllowedDate) {
      if (noticeDays > 0) {
        return `Start date ${formData.start_date} is within the required ${noticeDays}-day notice period (earliest allowed: ${minAllowedDate}).`;
      }
      return `Start date cannot be in the past.`;
    }
    if (isValidCalendarDate(formData.end_date)) {
      if (noticeDays > 0 && formData.end_date < minAllowedDate) {
        return `End date ${formData.end_date} is within the required ${noticeDays}-day notice period (earliest allowed: ${minAllowedDate}).`;
      }
      if (isValidCalendarDate(formData.start_date) && formData.end_date < formData.start_date) {
        return `End date cannot be earlier than start date.`;
      }
    }
    return null;
  }, [isPastLeave, noticeDays, minAllowedDate, formData.useMultipleDates, formData.selectedDates, formData.start_date, formData.end_date]);

  useEffect(() => {
    const computedDays = formData.useMultipleDates
      ? (formData.selectedDates || [])
          .filter(isValidCalendarDate)
          .reduce((total, d) => total + calculateWorkingDays(d, d, publicHolidays), 0)
      : isValidCalendarDate(formData.start_date) && isValidCalendarDate(formData.end_date)
        ? calculateWorkingDays(formData.start_date, formData.end_date, publicHolidays)
        : 0;

    setFormData((prev) =>
      prev.total_days === computedDays ? prev : { ...prev, total_days: computedDays }
    );
  }, [formData.useMultipleDates, formData.start_date, formData.end_date, formData.selectedDates, publicHolidays]);

  useEffect(() => {
    if (isPastLeave) {
      setFormData((prev) => ({
        ...prev,
        start_date: "",
        end_date: "",
        selectedDates: [],
        total_days: 0,
      }));
    }
  }, [isPastLeave]);

  const handleDateChange = (field, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };
      if (field === "start_date" || field === "end_date") {
        const days = calculateDays(newData.start_date, newData.end_date);
        newData.total_days = newData.isHalfDay ? days * 0.5 : days;
      }
      return newData;
    });
  };

  const handleHalfDayToggle = () => {
    setFormData((prev) => ({ ...prev, isHalfDay: false }));
  };

  const handleMultipleDatesToggle = (useMultiple) => {
    const baseDays = useMultiple
      ? formData.selectedDates.length
      : calculateDays(formData.start_date, formData.end_date);
    setFormData((prev) => ({ ...prev, isHalfDay: false, useMultipleDates: useMultiple, total_days: baseDays }));
  };

  const updateSelectedDates = (newDates) => {
    const workingDays = newDates.reduce(
      (total, d) => total + calculateWorkingDays(d, d, publicHolidays),
      0
    );
    setFormData((prev) => ({
      ...prev,
      isHalfDay: false,
      selectedDates: newDates,
      total_days: workingDays,
    }));
  };

  const addSelectedDate = (date) => {
    if (!date) return;
    if (!isPastLeave && minAllowedDate && date < minAllowedDate) {
      toast.error(`Date ${date} cannot be selected. This leave requires at least ${noticeDays} day(s) notice.`);
      return;
    }
    updateSelectedDates([...formData.selectedDates, date].sort());
  };

  const removeSelectedDate = (date) => {
    updateSelectedDates(formData.selectedDates.filter((d) => d !== date));
  };

  const handleMutationSuccess = (message) => {
    toast.success(message);
    if (onSuccess) onSuccess();
    if (onClose) onClose();
  };

  const createLeaveMutation = useMutation({
    mutationFn: (data) => leaveApi.createRequest(buildLeaveRequestPayload(data, false, isAdmin, employees)),
    onSuccess: () => handleMutationSuccess("Leave request submitted successfully."),
    onError: (error) => {
      console.error(error);
      toast.error(extractErrorMessage(error, "Failed to submit leave request."));
    },
  });

  const logPastLeaveMutation = useMutation({
    mutationFn: (data) => leaveApi.createRequest(buildLeaveRequestPayload(data, true, isAdmin, employees)),
    onSuccess: () => handleMutationSuccess("Past leave successfully logged."),
    onError: (error) => {
      console.error(error);
      toast.error(extractErrorMessage(error, "Failed to log past leave."));
    },
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const uploadResult = await uploadToCloudinary(file);
      if (!uploadResult || !uploadResult.secure_url) {
        throw new Error("Failed to upload document to cloud storage.");
      }
      setFormData((prev) => ({ ...prev, attachment_url: uploadResult.secure_url }));
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to upload file. Please try again.");
      setFormData((prev) => ({ ...prev, attachment_url: "" }));
    }
    setUploadingFile(false);
  };

  const { departmentName: applicantDeptName, colleagues: selectableColleagues } = useMemo(
    () => resolveDepartmentAndColleagues(employees, applicantEmployee),
    [employees, applicantEmployee]
  );

  const isReliefOfficerRequired = selectedLeaveTypeObj?.requiresReliefOfficer !== false;
  const isHandoverCompulsory = Boolean(
    selectedLeaveTypeObj?.requiresHandover ||
    selectedLeaveTypeObj?.handoverRequirement === "COMPULSORY"
  );

  const requiresAttachment = useMemo(() => {
    if (!selectedLeaveTypeObj) return false;
    return Boolean(isSupportingDocRequired(selectedLeaveTypeObj, formData.total_days));
  }, [selectedLeaveTypeObj, formData.total_days]);

  const hasRequiredRequestData = Boolean(
    formData.leave_type &&
    formData.reason.trim() &&
    formData.total_days > 0 &&
    !exceedsBalance &&
    !noticeViolationWarning &&
    (formData.useMultipleDates
      ? formData.selectedDates.length > 0
      : formData.start_date && formData.end_date) &&
    (!isAdmin || formData.employee_email) &&
    (!requiresAttachment || formData.attachment_url) &&
    (!isReliefOfficerRequired || isPastLeave || formData.relief_officer_id) &&
    (!isHandoverCompulsory || (formData.handover_note?.trim() || formData.handover_note_url))
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.leave_type) {
      toast.error("Please select a leave type.");
      return;
    }

    if (isAdmin && !formData.employee_email) {
      toast.error("Please select an employee for this leave request.");
      return;
    }

    const hasDates = formData.useMultipleDates
      ? formData.selectedDates.length > 0
      : Boolean(formData.start_date && formData.end_date);
    if (!hasDates || formData.total_days <= 0) {
      toast.error("Please select valid working leave dates.");
      return;
    }

    if (!formData.reason.trim()) {
      toast.error("Please provide a reason for your leave request.");
      return;
    }

    if (!isPastLeave && noticeDays > 0 && minAllowedDate) {
      const invalidDate = formData.useMultipleDates
        ? formData.selectedDates.find((d) => d < minAllowedDate)
        : (formData.start_date < minAllowedDate ? formData.start_date : null);
      if (invalidDate) {
        toast.error(`Date ${invalidDate} is within the ${noticeDays}-day notice period. Earliest date allowed is ${minAllowedDate}.`);
        return;
      }
    }

    if (requiresAttachment && !formData.attachment_url) {
      toast.error("Please upload a supporting document for your leave request.");
      return;
    }

    if (!isPastLeave && isReliefOfficerRequired && !formData.relief_officer_id) {
      toast.error("Please select a Relief Officer from your department to cover during your leave.");
      return;
    }

    if (isHandoverCompulsory && !formData.handover_note?.trim() && !formData.handover_note_url) {
      toast.error("Handover note is required for this leave type. Please upload a completed note.");
      return;
    }

    if (applicantAllocatedDays === 0) {
      toast.error(`This employee is not eligible for ${selectedLeaveTypeObj?.name || 'this leave type'} (0 days allocated).`);
      return;
    }

    if (exceedsBalance && maxAllowedDays !== null) {
      const pendingNote = selectedBalance?.pending > 0
        ? ` (${selectedBalance.pending} day(s) currently pending approval)`
        : "";
      toast.error(`You cannot request ${formData.total_days} days. Policy allows a maximum of ${maxAllowedDays} day(s)${pendingNote}.`);
      return;
    }

    if (isPastLeave) {
      const todayEnd = new Date().setHours(23, 59, 59, 999);
      const dates = formData.useMultipleDates && formData.selectedDates?.length > 0
        ? formData.selectedDates
        : [formData.start_date, formData.end_date];
      if (dates.some((d) => d && new Date(d).getTime() > todayEnd)) {
        toast.error("Past leave dates cannot be in the future.");
        return;
      }
      logPastLeaveMutation.mutate(formData);
    } else {
      createLeaveMutation.mutate(formData);
    }
  };

  const isSubmitting = isPastLeave ? logPastLeaveMutation.isPending : createLeaveMutation.isPending;

  return {
    formData,
    setFormData,
    uploadingFile,
    isSubmitting,
    selectedLeaveTypeObj,
    hasNoticePeriod,
    noticeDays,
    minAllowedDate,
    noticeViolationWarning,
    asOfDate,
    applicantDeptName,
    selectableColleagues,
    isHandoverCompulsory,
    isReliefOfficerRequired,
    requiresAttachment,
    hasRequiredRequestData,
    handleDateChange,
    handleHalfDayToggle,
    handleMultipleDatesToggle,
    addSelectedDate,
    removeSelectedDate,
    handleFileUpload,
    handleSubmit,
    availableLeaveTypes,
    applicantEmployee,
    selectedBalance,
    applicantAllocatedDays,
    maxAllowedDays,
    exceedsBalance,
    isLoadingApplicantBalances,
  };
}
