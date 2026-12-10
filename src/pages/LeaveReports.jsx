import React, { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { leaveApi } from "@/api";
import { useDepartments } from "@/hooks/useDepartmentsQuery";
import { useLeaveTypes } from "@/hooks/useLeaveTypesQuery";
import { useLeaveEligibleEmployees } from "@/hooks/useLeaveEligibleEmployeesQuery";
import { isSuperAdmin, isHrAdmin, isManager as checkIsManager } from "@/lib/roleUtils";
import { getRefId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, FileSpreadsheet, FileText, ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

import LeaveReportFilters from "@/components/Leave/reports/LeaveReportFilters";
import LeaveReportMetrics from "@/components/Leave/reports/LeaveReportMetrics";
import LeaveReportTable from "@/components/Leave/reports/LeaveReportTable";
import {
  resolveDatePreset,
  calculateLeaveMetrics,
  groupLeaveSummaryByEmployee,
  generateClientFallbackPreview,
  executeLeaveExport,
} from "@/components/Leave/reports/leaveReportUtils";

export default function LeaveReports() {
  const { user } = useAuth();
  const isAdmin = isSuperAdmin(user) || isHrAdmin(user);
  const isManager = checkIsManager(user) && !isAdmin;
  const isRegularEmployee = !isAdmin && !isManager;
  const selfEmployeeId = getRefId(user?.employeeId) || "";
  const defaultScope = isAdmin ? "team" : isManager ? "department" : "individual";

  // Filter States
  const [reportType, setReportType] = useState("summary"); // "summary" | "planning"
  const [scope, setScope] = useState(defaultScope); // "team" | "department" | "individual"
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(
    isRegularEmployee ? selfEmployeeId : ""
  );
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState("all");
  const [statusFilter, setStatusFilter] = useState("ALL"); // "ALL" | "APPROVED" | "PENDING"
  const [datePreset, setDatePreset] = useState("YEAR");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [includeItemized, setIncludeItemized] = useState(true);
  const [previewTab, setPreviewTab] = useState("main"); // "main" | "itemized"
  const [isExporting, setIsExporting] = useState(false);

  // Queries for reference data
  const { data: departments = [] } = useDepartments();
  const { data: rawLeaveTypes = [] } = useLeaveTypes();
  const { data: eligibleEmployees = [] } = useLeaveEligibleEmployees();
  const managerDepartmentId =
    typeof user?.employeeId?.departmentId === "object"
      ? user.employeeId.departmentId._id || user.employeeId.departmentId.id
      : user?.employeeId?.departmentId;
  const defaultDepartments =
    isManager && managerDepartmentId ? [String(managerDepartmentId)] : [];
  const selectedDepartmentsMatchDefault =
    selectedDepartments.length === defaultDepartments.length &&
    defaultDepartments.every((id) =>
      selectedDepartments.some((selectedId) => String(selectedId) === String(id)),
    );
  const hasActiveFilters =
    scope !== defaultScope ||
    (scope === "department" && !selectedDepartmentsMatchDefault) ||
    datePreset !== "YEAR" ||
    Boolean(customStartDate || customEndDate) ||
    selectedLeaveTypeId !== "all" ||
    statusFilter !== "ALL";

  const resetFilters = () => {
    setScope(defaultScope);
    setSelectedDepartments(defaultDepartments);
    setSelectedEmployeeId(isRegularEmployee ? selfEmployeeId : "");
    setDatePreset("YEAR");
    setCustomStartDate("");
    setCustomEndDate("");
    setSelectedLeaveTypeId("all");
    setStatusFilter("ALL");
  };

  // Filter active leave policies
  const leaveTypes = useMemo(() => {
    return Array.isArray(rawLeaveTypes) ? rawLeaveTypes.filter((t) => t.isActive !== false) : [];
  }, [rawLeaveTypes]);

  // Constrain default scope for managers and regular employees
  useEffect(() => {
    if (isRegularEmployee) {
      if (scope !== "individual") setScope("individual");
      if (selfEmployeeId && selectedEmployeeId !== selfEmployeeId) {
        setSelectedEmployeeId(selfEmployeeId);
      }
      return;
    }
    if (!isManager) return;
    if (scope === "team") setScope("department");
    if (managerDepartmentId && selectedDepartments.length === 0) {
      setSelectedDepartments([String(managerDepartmentId)]);
    }
  }, [isRegularEmployee, selfEmployeeId, selectedEmployeeId, isManager, managerDepartmentId, scope, selectedDepartments.length]);

  // Compute resolved date range
  const resolvedDateRange = useMemo(() => {
    return resolveDatePreset(datePreset, customStartDate, customEndDate);
  }, [datePreset, customStartDate, customEndDate]);

  // Request parameters for preview and export
  const exportParams = useMemo(() => {
    return {
      reportType,
      scope,
      scopeIds:
        scope === "department"
          ? selectedDepartments
          : scope === "individual"
          ? selectedEmployeeId
            ? [selectedEmployeeId]
            : []
          : [],
      dateRange: resolvedDateRange,
      statusFilter,
      leaveTypeId: selectedLeaveTypeId === "all" ? null : selectedLeaveTypeId,
      includeItemized,
    };
  }, [
    reportType,
    scope,
    selectedDepartments,
    selectedEmployeeId,
    resolvedDateRange,
    statusFilter,
    selectedLeaveTypeId,
    includeItemized,
  ]);

  // Fetch Preview Data via API or calculate with local fallback
  const {
    data: previewResponse,
    isLoading: loadingPreview,
  } = useQuery({
    queryKey: ["leave-export-preview", exportParams],
    queryFn: async () => {
      try {
        const res = await leaveApi.getLeaveReportPreview(exportParams);
        return res?.data || res;
      } catch (err) {
        return generateClientFallbackPreview({
          employees: eligibleEmployees,
          leaveTypes,
          params: exportParams,
          user,
        });
      }
    },
    enabled: Boolean(user && (scope !== "individual" || selectedEmployeeId)),
    staleTime: 30000,
  });

  const previewData = previewResponse?.data || previewResponse || { headers: [], rows: [] };
  const headers = previewData.headers || [];
  const rows = previewData.rows || [];
  const itemizedSheet = previewData.itemizedSheet || null;

  // Group summary rows by employee to eliminate Cartesian repetition
  const groupedEmployees = useMemo(() => {
    return groupLeaveSummaryByEmployee(rows);
  }, [rows]);

  // Summary Metrics calculation
  const metrics = useMemo(() => {
    return calculateLeaveMetrics(reportType, rows);
  }, [reportType, rows]);

  // Full-Dataset Export Handler (Exports all records regardless of UI pagination)
  const handleExport = async (format) => {
    if (scope === "individual" && !selectedEmployeeId) {
      toast.error("Please select an employee for Individual scope export.");
      return;
    }
    if (scope === "department" && selectedDepartments.length === 0) {
      toast.error("Please select at least one department for Department-Wide export.");
      return;
    }

    setIsExporting(true);
    const toastId = toast.loading(`Preparing ${format.toUpperCase()} export...`);

    try {
      const filename = await executeLeaveExport({
        format,
        exportParams,
        headers,
        rows,
        itemizedSheet,
        reportType,
        scope,
        selectedDepartments,
        departments,
        selectedEmployeeId,
        eligibleEmployees,
        resolvedDateRange,
        leaveApi,
      });

      toast.success(`Successfully exported ${filename}`, { id: toastId });
    } catch (err) {
      toast.error(`Export failed: ${err.message || "Unknown error"}`, { id: toastId });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">


      </div>


      {/* Summary Metrics Cards */}
      <LeaveReportMetrics metrics={metrics} />

      {/* Filter and Scope Configuration */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-4">
        <div className="min-w-0 flex-1">
          <LeaveReportFilters
            reportType={reportType}
            setReportType={setReportType}
            scope={scope}
            setScope={setScope}
            defaultScope={defaultScope}
            isAdmin={isAdmin}
            departments={departments}
            selectedDepartments={selectedDepartments}
            setSelectedDepartments={setSelectedDepartments}
            defaultDepartments={defaultDepartments}
            eligibleEmployees={eligibleEmployees}
            selectedEmployeeId={selectedEmployeeId}
            setSelectedEmployeeId={setSelectedEmployeeId}
            includeItemized={includeItemized}
            setIncludeItemized={setIncludeItemized}
            datePreset={datePreset}
            setDatePreset={setDatePreset}
            customStartDate={customStartDate}
            setCustomStartDate={setCustomStartDate}
            customEndDate={customEndDate}
            setCustomEndDate={setCustomEndDate}
            selectedLeaveTypeId={selectedLeaveTypeId}
            setSelectedLeaveTypeId={setSelectedLeaveTypeId}
            leaveTypes={leaveTypes}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            onModeChange={() => setPreviewTab("main")}
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
              disabled={isExporting}
              className="h-9 px-3.5 text-xs gap-1.5 shrink-0"
            >
              <span>Reset filters</span>
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                disabled={isExporting || rows.length === 0}
                className="h-9 px-4 flex-1 sm:flex-initial bg-slate-900 text-white hover:bg-slate-800 text-xs font-medium rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Exporting...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Report</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-1.5 rounded-xl shadow-lg border border-slate-200">
              <DropdownMenuItem
                onClick={() => handleExport("xlsx")}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg cursor-pointer hover:bg-slate-100"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <div className="flex flex-col">
                  <span>Download as Excel</span>
                  <span className="text-[10px] text-slate-400">Microsoft Excel (.xlsx)</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleExport("csv")}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg cursor-pointer hover:bg-slate-100"
              >
                <FileText className="w-4 h-4 text-blue-600" />
                <div className="flex flex-col">
                  <span>Download as CSV</span>
                  <span className="text-[10px] text-slate-400">Comma-Separated Values (.csv)</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>


      {/* Paginated Live Preview Table */}
      <LeaveReportTable
        headers={headers}
        rows={rows}
        groupedEmployees={groupedEmployees}
        itemizedSheet={itemizedSheet}
        loadingPreview={loadingPreview}
        reportType={reportType}
        previewTab={previewTab}
        setPreviewTab={setPreviewTab}
      />
    </div>
  );
}
