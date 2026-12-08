import React, { useState, useMemo } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Calendar, Users, FileText, Tag, CheckCircle2 } from "lucide-react";

import DateRangeFilterModal from "./modals/DateRangeFilterModal";
import DepartmentFilterModal from "./modals/DepartmentFilterModal";
import EmployeeFilterModal from "./modals/EmployeeFilterModal";

const DATE_PRESET_LABELS = {
  YEAR: "This Year",
  QUARTER: "This Quarter",
  MONTH: "This Month",
  CUSTOM: "Custom Range",
};

const STATUS_LABELS = {
  ALL: "All Statuses",
  APPROVED: "Approved",
  PENDING: "Pending",
};

const PILL_CLASS =
  "inline-flex items-center gap-1.5 h-8 px-3 sm:px-3.5 rounded-full text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer max-w-full whitespace-nowrap";

export default function LeaveReportFilters({
  reportType,
  setReportType,
  scope,
  setScope,
  isAdmin,
  departments = [],
  selectedDepartments = [],
  setSelectedDepartments,
  eligibleEmployees = [],
  selectedEmployeeId,
  setSelectedEmployeeId,
  datePreset,
  setDatePreset,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate,
  selectedLeaveTypeId,
  setSelectedLeaveTypeId,
  leaveTypes = [],
  statusFilter,
  setStatusFilter,
  onModeChange,
}) {
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [empModalOpen, setEmpModalOpen] = useState(false);

  const selectedEmployeeLabel = useMemo(() => {
    if (scope !== "individual" || !selectedEmployeeId) return null;
    const emp = eligibleEmployees.find((e) => String(e._id || e.id) === String(selectedEmployeeId));
    return emp ? emp.fullName || `${emp.firstName || ""} ${emp.lastName || ""}`.trim() : "1 Employee";
  }, [scope, selectedEmployeeId, eligibleEmployees]);

  const scopeLabel = useMemo(() => {
    if (scope === "team") return "All Team";
    if (scope === "department") {
      return selectedDepartments.length > 0
        ? `Departments (${selectedDepartments.length})`
        : "Department";
    }
    return selectedEmployeeLabel || "Individual";
  }, [scope, selectedDepartments.length, selectedEmployeeLabel]);

  const dateLabel = useMemo(() => {
    if (datePreset === "CUSTOM" && customStartDate && customEndDate) {
      return `${customStartDate} – ${customEndDate}`;
    }
    return DATE_PRESET_LABELS[datePreset] || "This Year";
  }, [datePreset, customStartDate, customEndDate]);

  const leaveTypeLabel = useMemo(() => {
    if (selectedLeaveTypeId === "all") return "All Leave Types";
    const found = leaveTypes.find((t) => String(t._id || t.id) === String(selectedLeaveTypeId));
    return found?.name || "Leave Type";
  }, [selectedLeaveTypeId, leaveTypes]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {/* Report Type Pill */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={PILL_CLASS}>
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>{reportType === "summary" ? "Balances & Utilization" : "Leave Planning"}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuItem
              onClick={() => {
                setReportType("summary");
                onModeChange?.();
              }}
            >
              Balances & Utilization
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setReportType("planning");
                onModeChange?.();
              }}
            >
              Leave Planning
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Scope Pill */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={PILL_CLASS}>
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>{scopeLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {isAdmin && (
              <DropdownMenuItem onClick={() => setScope("team")}>
                All Team
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => setDeptModalOpen(true)}>
              Department...
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setEmpModalOpen(true)}>
              Individual Employee...
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Date Range Pill */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={PILL_CLASS}>
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>{dateLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuItem onClick={() => setDatePreset("YEAR")}>
              This Year
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setDatePreset("QUARTER")}>
              This Quarter
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setDatePreset("MONTH")}>
              This Month
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setDateModalOpen(true)}>
              Custom...
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Leave Type Pill */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={PILL_CLASS}>
              <Tag className="w-3.5 h-3.5 text-slate-500" />
              <span>{leaveTypeLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48 max-h-64 overflow-y-auto">
            <DropdownMenuItem onClick={() => setSelectedLeaveTypeId("all")}>
              All Leave Types
            </DropdownMenuItem>
            {leaveTypes.map((lt) => {
              const id = String(lt._id || lt.id);
              return (
                <DropdownMenuItem key={id} onClick={() => setSelectedLeaveTypeId(id)}>
                  {lt.name}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status Pill */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={PILL_CLASS}>
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
              <span>{STATUS_LABELS[statusFilter] || "All Statuses"}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuItem onClick={() => setStatusFilter("ALL")}>
              All Statuses
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("APPROVED")}>
              Approved
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("PENDING")}>
              Pending
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <DateRangeFilterModal
        open={dateModalOpen}
        onOpenChange={setDateModalOpen}
        initialStartDate={customStartDate}
        initialEndDate={customEndDate}
        onApply={(start, end) => {
          setCustomStartDate(start);
          setCustomEndDate(end);
          setDatePreset("CUSTOM");
        }}
        onClear={() => {
          setCustomStartDate("");
          setCustomEndDate("");
          setDatePreset("YEAR");
        }}
      />

      <DepartmentFilterModal
        open={deptModalOpen}
        onOpenChange={setDeptModalOpen}
        departments={departments}
        selectedDepartments={selectedDepartments}
        onApply={(depts) => {
          setSelectedDepartments(depts);
          setScope("department");
        }}
      />

      <EmployeeFilterModal
        open={empModalOpen}
        onOpenChange={setEmpModalOpen}
        employees={eligibleEmployees}
        selectedEmployeeId={selectedEmployeeId}
        isIndividualScope={scope === "individual"}
        onSelect={(empId) => {
          setSelectedEmployeeId(empId);
          setScope("individual");
        }}
      />
    </>
  );
}
