import React from "react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, Paperclip, XCircle, Calendar, Briefcase } from "lucide-react";
import LeaveHandoverFormSection from "@/components/Leave/LeaveHandoverFormSection";
import LeaveDateSelectionSection from "@/components/Leave/LeaveDateSelectionSection";
import LeaveBalanceIndicator from "@/components/Leave/LeaveBalanceIndicator";
import { useLeaveOverviewForm } from "@/components/Leave/useLeaveOverviewForm";
import { formatEmploymentType } from "@/lib/formOptions";

const FIELD_LABEL = "text-xs font-medium text-slate-700";
const CONTROL =
  "h-10 text-sm bg-white border-slate-200 rounded-lg px-3.5 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 transition-colors w-full";

export default function LeaveOverviewFormCard({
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
  const vm = useLeaveOverviewForm({
    isOpen,
    user,
    isAdmin,
    isPastLeave,
    initialValues,
    employees,
    leaveTypes,
    leaveBalances,
    publicHolidays,
    onClose,
    onSuccess,
  });

  const displayLeaveTypes = vm.applicantEmployee ? vm.availableLeaveTypes || [] : leaveTypes;

  const employeeClassificationLabel = React.useMemo(() => {
    if (!vm.applicantEmployee) return null;
    const parts = [
      formatEmploymentType(vm.applicantEmployee.employmentType || vm.applicantEmployee.employment_type),
      vm.applicantEmployee.employeeClass || vm.applicantEmployee.employee_class,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(" · ") : null;
  }, [vm.applicantEmployee]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
      <DialogContent className="max-w-xl max-h-[90vh] flex flex-col p-0 overflow-hidden sm:rounded-2xl">
        <DialogHeader className="px-6 py-4 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center justify-between pr-6 gap-2">
            <DialogTitle className="text-base font-semibold text-slate-900 font-heading">
              {isPastLeave ? "Log Past Leave" : "New Leave Request"}
            </DialogTitle>
            {employeeClassificationLabel && (
              <Badge variant="outline" className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 bg-slate-50 border-slate-200">
                <Briefcase className="w-3 h-3 text-slate-400" />
                {employeeClassificationLabel}
              </Badge>
            )}
          </div>
          <DialogDescription className="sr-only">
            Submit a leave request with dates and supporting details.
          </DialogDescription>
        </DialogHeader>

        <form id="leave-request-form" onSubmit={vm.handleSubmit} className="flex-1 px-6 py-5 space-y-5 overflow-y-auto bg-white">
          {isAdmin && (
            <div className="space-y-1.5">
              <Label className={FIELD_LABEL}>
                {isPastLeave ? "Log For" : "Employee"} <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={vm.formData.employee_email}
                onValueChange={(value) => vm.setFormData((prev) => ({ ...prev, employee_email: value }))}
              >
                <SelectTrigger className={CONTROL}>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  {employees.map((emp) => (
                    <SelectItem key={emp.id || emp._id} value={emp.email}>
                      {emp.full_name || emp.fullName} — {emp.job_title || emp.jobTitle || "Staff"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Leave Type */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className={FIELD_LABEL}>
                Leave Type <span className="text-rose-500">*</span>
              </Label>
              {vm.maxAllowedDays !== null && vm.formData.leave_type && (
                <span className={`text-xs ${vm.exceedsBalance ? "text-rose-600 font-semibold" : "text-slate-500"}`}>
                  {vm.maxAllowedDays} {vm.maxAllowedDays === 1 ? "day" : "days"} available
                </span>
              )}
            </div>
            <Select
              value={vm.formData.leave_type}
              onValueChange={(value) => vm.setFormData((prev) => ({ ...prev, leave_type: value }))}
            >
              <SelectTrigger className={CONTROL}>
                <SelectValue placeholder="Select leave type" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                {displayLeaveTypes.length > 0 ? (
                  displayLeaveTypes.map((type) => (
                    <SelectItem key={type.id || type._id} value={type.id || type._id}>
                      {type.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem disabled value="none">No leave types available</SelectItem>
                )}
              </SelectContent>
            </Select>
            {!isPastLeave && vm.hasNoticePeriod && vm.noticeDays > 0 && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {vm.noticeDays}-day notice required
                  {vm.minAllowedDate ? ` · Earliest: ${format(new Date(`${vm.minAllowedDate}T00:00:00`), "MMM d, yyyy")}` : ""}
                </span>
              </p>
            )}
            {vm.formData.leave_type && (
              <LeaveBalanceIndicator
                allocatedDays={vm.applicantAllocatedDays}
                selectedBalance={vm.selectedBalance}
                asOfDate={vm.asOfDate}
              />
            )}
          </div>

          {vm.noticeViolationWarning && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {vm.noticeViolationWarning}
            </div>
          )}

          <LeaveDateSelectionSection
            formData={vm.formData}
            isPastLeave={isPastLeave}
            minAllowedDate={vm.minAllowedDate}
            maxAllowedDays={vm.maxAllowedDays}
            exceedsBalance={vm.exceedsBalance}
            handleDateChange={vm.handleDateChange}
            handleHalfDayToggle={vm.handleHalfDayToggle}
            handleMultipleDatesToggle={vm.handleMultipleDatesToggle}
            addSelectedDate={vm.addSelectedDate}
            removeSelectedDate={vm.removeSelectedDate}
          />

          {/* Reason */}
          <div className="space-y-1.5">
            <Label className={FIELD_LABEL}>
              Reason <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              value={vm.formData.reason}
              onChange={(e) => vm.setFormData((prev) => ({ ...prev, reason: e.target.value }))}
              rows={2}
              placeholder="Brief reason for time off..."
              className="text-sm bg-white border-slate-200 rounded-lg p-3 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 resize-none"
              required
            />
          </div>

          <LeaveHandoverFormSection
            isCompulsory={vm.isHandoverCompulsory}
            requiresReliefOfficer={vm.isReliefOfficerRequired}
            departmentName={vm.applicantDeptName}
            reliefOfficerId={vm.formData.relief_officer_id}
            onReliefOfficerChange={(val) => vm.setFormData((prev) => ({ ...prev, relief_officer_id: val }))}
            colleagues={vm.selectableColleagues}
            handoverNote={vm.formData.handover_note}
            onHandoverNoteChange={(val) => vm.setFormData((prev) => ({ ...prev, handover_note: val }))}
            handoverNoteUrl={vm.formData.handover_note_url}
            onHandoverNoteUrlChange={(url) => vm.setFormData((prev) => ({ ...prev, handover_note_url: url }))}
          />

          {/* Supporting Document */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <Label className={FIELD_LABEL}>
              Supporting Document{" "}
              {vm.requiresAttachment ? (
                <span className="text-rose-500">*</span>
              ) : (
                <span className="text-slate-400 font-normal">(Optional)</span>
              )}
            </Label>
            <input
              type="file"
              id="attachment"
              onChange={vm.handleFileUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            />
            {vm.formData.attachment_url ? (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                <div className="flex items-center gap-2 truncate">
                  <Paperclip className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="font-medium truncate">Document attached</span>
                </div>
                <button
                  type="button"
                  onClick={() => vm.setFormData((prev) => ({ ...prev, attachment_url: "" }))}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  title="Remove document"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => document.getElementById("attachment")?.click()}
                disabled={vm.uploadingFile}
                className="h-9 px-3.5 text-xs font-medium text-slate-700 border-slate-200 hover:bg-slate-50 rounded-lg gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                {vm.uploadingFile ? "Uploading..." : "Attach File"}
              </Button>
            )}
          </div>
        </form>

        <DialogFooter className="flex justify-end gap-2.5 px-6 py-4 border-t border-slate-100 bg-white shrink-0">
          <Button type="button" variant="outline" onClick={onClose} disabled={vm.isSubmitting} className="h-9 px-4 text-xs font-semibold rounded-lg cursor-pointer">
            Cancel
          </Button>
          <Button
            form="leave-request-form"
            type="submit"
            disabled={!vm.hasRequiredRequestData || vm.exceedsBalance || vm.isSubmitting}
            className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
          >
            {isPastLeave
              ? vm.isSubmitting ? "Logging..." : "Log Past Leave"
              : vm.isSubmitting ? "Submitting..." : "Submit Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
