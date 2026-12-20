import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format, isWeekend } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, AlertTriangle, ChevronLeft, ChevronRight, X, Info, Send } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatLeaveStatus, getLeaveStatusBadgeClass } from "@/lib/leaveStatus";
import { useLeaveHeatmapPlanner } from "./planner/useLeaveHeatmapPlanner";
import LeavePlannerLegend from "./planner/LeavePlannerLegend";

export default function LeaveHeatmapCalendar({ year, onYearChange }) {
  const navigate = useNavigate();
  const selectedYear = year || new Date().getFullYear();
  const vm = useLeaveHeatmapPlanner(selectedYear);
  const [confirmResubmitOpen, setConfirmResubmitOpen] = useState(false);

  const getCellClasses = (day) => {
    if (!day) return "bg-transparent";
    const dateStr = format(day, "yyyy-MM-dd");
    const weekend = isWeekend(day);
    const holiday = vm.holidayMap.has(dateStr);
    const isToday = dateStr === vm.todayStr;
    const isPast = vm.isPastDay(day);
    const overCapacity = vm.viewMode === "team" && vm.isOverCapacity(dateStr);

    const todayRing = isToday ? " ring-2 ring-slate-900 ring-offset-1 font-semibold" : "";
    const capacityRing = overCapacity ? " ring-2 ring-red-500 ring-offset-1" : todayRing;

    if (vm.viewMode === "personal") {
      if (vm.selectedDates.includes(dateStr)) {
        return "bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer shadow-xs border border-emerald-600 font-medium" + todayRing;
      }
      if (holiday) return "bg-sky-100 text-sky-800 cursor-not-allowed border border-sky-200" + todayRing;
      if (weekend) return "bg-slate-200/70 text-slate-400 cursor-not-allowed border border-transparent";
      if (isPast) return "bg-slate-50 text-slate-400 opacity-50 cursor-not-allowed border border-slate-100";
      return "bg-white text-slate-700 hover:bg-slate-100 cursor-pointer border border-slate-200/90" + todayRing;
    }

    if (holiday) return "bg-sky-100 text-sky-800 border border-sky-200" + todayRing;
    if (weekend) return "bg-slate-200/70 text-slate-400 border border-transparent";
    const count = vm.teamDateData.counts[dateStr] || 0;
    if (count === 0) return "bg-white text-slate-700 border border-slate-200/80" + capacityRing;

    const details = vm.teamDateData.details[dateStr] || [];
    const hasApproved = details.some((d) => d.type === "Approved Leave" || d.type === "Approved");
    if (hasApproved) {
      if (count === 1) return "bg-indigo-400 text-white font-medium border border-indigo-500" + capacityRing;
      if (count === 2) return "bg-indigo-600 text-white font-medium border border-indigo-700 shadow-xs" + capacityRing;
      return "bg-indigo-800 text-white font-medium border border-indigo-900 shadow-xs" + capacityRing;
    }
    if (count === 1) return "bg-orange-300 text-orange-950 font-medium border border-orange-400" + capacityRing;
    if (count === 2) return "bg-orange-500 text-white font-medium border border-orange-600 shadow-xs" + capacityRing;
    return "bg-red-600 text-white font-medium border border-red-700 shadow-xs" + capacityRing;
  };

  const getTooltipContent = (day) => {
    if (!day) return null;
    const dateStr = format(day, "yyyy-MM-dd");
    const holidayName = vm.holidayMap.get(dateStr);
    const label = format(day, "MMMM d, yyyy");

    if (vm.viewMode === "personal") {
      return (
        <div className="flex flex-col gap-0.5 text-xs">
          <div className="font-semibold">{label}{dateStr === vm.todayStr ? " (Today)" : ""}</div>
          {holidayName && <div className="text-sky-600">{holidayName} (Public Holiday)</div>}
          {!holidayName && !isWeekend(day) && vm.isPastDay(day) && <div className="text-slate-400">Past date</div>}
        </div>
      );
    }

    const details = vm.teamDateData.details[dateStr] || [];
    if (details.length === 0 && !holidayName) return <span className="text-xs">{label}</span>;
    return (
      <div className="flex flex-col gap-1 text-xs">
        <div className="pb-1 font-semibold border-b">{label}</div>
        {holidayName && <div className="text-sky-600">{holidayName} (Public Holiday)</div>}
        {details.map((d, idx) => (
          <div key={idx}>{d.name} ({d.type})</div>
        ))}
        {vm.isOverCapacity(dateStr) && (
          <div className="flex items-center gap-1 pt-1 font-medium text-rose-600 border-t">
            <AlertTriangle className="w-3 h-3" /> Over capacity ({vm.capacityLimit})
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="w-full overflow-hidden border-slate-200/90 shadow-xs rounded-2xl">
      <CardHeader className="flex flex-col justify-between gap-4 md:flex-row md:items-center bg-slate-50/50 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-3">
            <CardTitle className="text-base font-semibold text-slate-900 font-heading">
              Annual Leave Planner
            </CardTitle>
            {onYearChange && (
              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onYearChange(selectedYear - 1)}
                  className="h-6 w-6 text-slate-600 hover:text-slate-900 cursor-pointer"
                  aria-label="Previous year"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Button>
                <span className="px-2 text-xs font-semibold tabular-nums text-slate-900">
                  {selectedYear}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onYearChange(selectedYear + 1)}
                  className="h-6 w-6 text-slate-600 hover:text-slate-900 cursor-pointer"
                  aria-label="Next year"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}
          </div>
          <CardDescription className="mt-1 text-xs text-slate-500">
            {vm.viewMode === "personal"
              ? "Click working days or add a range to plan your annual leave."
              : "Team leave overlap and approved time off across the year."}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {vm.isOrgAdmin && vm.viewMode === "team" && vm.departments?.length > 0 && (
            <Select value={vm.selectedDepartment} onValueChange={vm.setSelectedDepartment}>
              <SelectTrigger className="w-[170px] h-9 text-xs bg-white border-slate-200 rounded-lg">
                <SelectValue placeholder="All Company" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="all">All Company</SelectItem>
                {vm.departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {!vm.isSuperAdminUser && vm.canViewTeam && (
            <div className="inline-flex p-0.5 rounded-lg bg-slate-200/70 border border-slate-200">
              <button
                type="button"
                onClick={() => vm.setViewMode("team")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  vm.viewMode === "team" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Team Calendar
              </button>
              <button
                type="button"
                onClick={() => vm.setViewMode("personal")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  vm.viewMode === "personal" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                My Plan
              </button>
            </div>
          )}

          {vm.viewMode === "personal" && !vm.isSuperAdminUser && (
            <Button
              size="sm"
              onClick={() => {
                if (vm.myPlan?.status === "APPROVED" && vm.hasPlanChanges) {
                  setConfirmResubmitOpen(true);
                } else {
                  vm.submitPlan();
                }
              }}
              disabled={
                vm.isSubmitting ||
                (vm.myPlan?.status === "APPROVED" && !vm.hasPlanChanges) ||
                vm.selectedDates.length === 0 ||
                (vm.availableAnnualDays !== null && vm.selectedDates.length > vm.availableAnnualDays)
              }
              className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
            >
              {vm.isSubmitting
                ? "Submitting..."
                : vm.myPlan?.status === "APPROVED"
                ? vm.hasPlanChanges
                  ? "Update & Resubmit"
                  : "Plan Approved"
                : "Submit Plan"}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        {vm.isInitialLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading leave calendar...</span>
          </div>
        ) : vm.hasLoadError ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs text-rose-600">
            <AlertTriangle className="w-4 h-4" />
            <span>Unable to load leave calendar. Refresh to try again.</span>
          </div>
        ) : (
          <div className="flex flex-col space-y-5">
            {vm.viewMode === "personal" && (
              <>
                {/* Policy Forecast Notice */}
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900">
                  <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-medium">
                      Leave Planning is a schedule forecast only and does not deduct from your actual leave balance.
                    </p>
                    <p className="text-blue-700">
                      When it is time to take leave, you must submit a formal Leave Request
                      {vm.annualNoticeDays > 0
                        ? ` at least ${vm.annualNoticeDays} day(s) in advance per company policy.`
                        : " per company policy."}
                      {vm.myPlan?.status === "APPROVED" && !vm.hasPlanChanges
                        ? " Click any date on the calendar to modify and resubmit your plan."
                        : ""}
                    </p>
                  </div>
                </div>

                {vm.isPreConfirmation && (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      Annual leave planning becomes available once your employment is confirmed.
                    </span>
                  </div>
                )}

                {/* Allowance Summary */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="w-3.5 h-3.5 bg-emerald-500 border border-emerald-600 rounded-sm" />
                    <span className="font-medium text-slate-800">
                      Planned: <strong>{vm.selectedDates.length}</strong>
                      {vm.availableAnnualDays !== null && (
                        <span className="text-slate-500 font-normal"> / {vm.availableAnnualDays} days</span>
                      )}
                      {vm.isConfirmationYear && !vm.isPreConfirmation && (
                        <span className="text-indigo-600 font-normal"> (prorated · {vm.confirmedMonthsInYear}/12 mos)</span>
                      )}
                      {vm.plannableLeaveTypeName && (
                        <span className="text-slate-400 font-normal"> · {vm.plannableLeaveTypeName}</span>
                      )}
                    </span>
                    {vm.availableAnnualDays === 0 || vm.availableAnnualDays === null ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                        {vm.isPreConfirmation ? "Pending confirmation" : "No plannable leave allowance"}
                      </span>
                    ) : (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          vm.selectedDates.length > vm.availableAnnualDays
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {vm.selectedDates.length > vm.availableAnnualDays
                          ? `${vm.selectedDates.length - vm.availableAnnualDays} over limit`
                          : `${vm.availableAnnualDays - vm.selectedDates.length} remaining`}
                      </span>
                    )}
                  </div>
                  {vm.myPlan?.status && (
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getLeaveStatusBadgeClass(vm.myPlan.status)}`}>
                      {formatLeaveStatus(vm.myPlan.status)}
                    </span>
                  )}
                </div>

                {/* Add Date Range Bar */}
                {!vm.isSuperAdminUser && (!vm.isPreConfirmation || (vm.availableAnnualDays ?? 0) > 0) && (
                  <div className="flex flex-wrap items-center gap-2.5 p-3 border rounded-xl bg-slate-50/70 border-slate-200/80">
                    <span className="text-xs font-medium text-slate-700">Add Range:</span>
                    <Input
                      type="date"
                      value={vm.rangeStart}
                      onChange={(e) => vm.setRangeStart(e.target.value)}
                      className="h-8 text-xs max-w-[148px] bg-white"
                    />
                    <span className="text-xs text-slate-400">to</span>
                    <Input
                      type="date"
                      value={vm.rangeEnd}
                      onChange={(e) => vm.setRangeEnd(e.target.value)}
                      className="h-8 text-xs max-w-[148px] bg-white"
                    />
                    <Button type="button" size="sm" variant="outline" onClick={vm.handleAddRange} className="h-8 text-xs bg-white cursor-pointer">
                      Add Range
                    </Button>
                    {vm.selectedDates.length > 0 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => vm.setSelectedDates([])}
                        className="h-8 ml-auto text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        Clear All
                      </Button>
                    )}
                  </div>
                )}

                {/* Planned Ranges Pills */}
                {vm.plannedRanges.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {vm.plannedRanges.map((r, idx) => {
                      const reqStatus =
                        vm.myPlan?.status === "APPROVED" && !vm.hasPlanChanges
                          ? vm.getRangeRequestStatus(r)
                          : null;
                      return (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                        >
                          <span>
                            {r.start === r.end
                              ? format(new Date(`${r.start}T00:00:00`), "MMM d")
                              : `${format(new Date(`${r.start}T00:00:00`), "MMM d")} – ${format(new Date(`${r.end}T00:00:00`), "MMM d")}`}
                            {" "}({r.dates.length}d)
                          </span>
                          {reqStatus === "APPROVED" && (
                            <span className="px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 text-[10px] font-semibold">
                              Leave Approved
                            </span>
                          )}
                          {reqStatus === "PENDING" && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">
                              Requested
                            </span>
                          )}
                          {reqStatus === "NOT_REQUESTED" && (
                            <button
                              type="button"
                              onClick={() => {
                                const params = new URLSearchParams({
                                  tab: "overview",
                                  requestStart: r.start,
                                  requestEnd: r.end,
                                  ...(vm.annualLeaveTypeId ? { leaveTypeId: vm.annualLeaveTypeId } : {}),
                                });
                                navigate(`/leavemanagement?${params.toString()}`);
                              }}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white text-slate-700 hover:text-indigo-700 border border-slate-200 text-[10px] font-semibold cursor-pointer"
                            >
                              <Send className="w-2.5 h-2.5" />
                              Request Leave
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => vm.removeRange(r.dates)}
                            className="text-emerald-600 hover:text-rose-600 cursor-pointer"
                            aria-label="Remove range"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* 12-Month Calendar Grid */}
            <TooltipProvider delayDuration={100}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7 gap-y-8">
                {vm.months.map(({ monthStart, days, prefix }, mIndex) => (
                  <div key={mIndex} className="flex flex-col">
                    <h4 className="font-semibold text-sm text-slate-900 mb-2.5 text-center">
                      {format(monthStart, "MMMM")}
                    </h4>
                    <div className="grid grid-cols-7 gap-1 mb-1.5 text-center text-[11px] text-slate-400 font-medium">
                      <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {[...prefix, ...days].map((day, i) => {
                        if (!day) return <div key={i} className="aspect-square" />;
                        return (
                          <Tooltip key={i}>
                            <TooltipTrigger asChild>
                              <div
                                onClick={() => vm.handleDayClick(day)}
                                className={`aspect-square flex items-center justify-center text-[11px] rounded-md transition-colors select-none ${getCellClasses(day)}`}
                              >
                                {format(day, "d")}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="border shadow-md bg-popover text-popover-foreground">
                              {getTooltipContent(day)}
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </TooltipProvider>

            <LeavePlannerLegend viewMode={vm.viewMode} capacityLimit={vm.capacityLimit} />
          </div>
        )}
      </CardContent>

      <AlertDialog open={confirmResubmitOpen} onOpenChange={setConfirmResubmitOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Update and resubmit approved leave plan?</AlertDialogTitle>
            <AlertDialogDescription>
              Modifying an already-approved annual leave plan will reset its status to Pending Review so your manager or HR can re-approve the updated schedule.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmResubmitOpen(false);
                vm.submitPlan();
              }}
            >
              Update & Resubmit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
