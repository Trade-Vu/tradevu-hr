import React, { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAddEmployeeForm } from "./add-form/useAddEmployeeForm";

const FIELD_LABEL = "text-xs font-medium text-slate-700 leading-none";
const CONTROL =
  "h-10 text-sm bg-white border border-slate-200 rounded-lg px-3.5 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 placeholder:text-slate-400 transition-colors w-full";

function FieldLabelRow({ htmlFor, label, required = false, hint = null }) {
  return (
    <div className="flex items-center justify-between gap-2 h-5">
      <Label htmlFor={htmlFor} className={FIELD_LABEL}>
        {label} {required && <span className="text-rose-500">*</span>}
      </Label>
      {hint && <span className="text-[11px] text-slate-400 leading-none">{hint}</span>}
    </div>
  );
}

export default function AddEmployeeForm({
  templates = [],
  departments = [],
  onSubmit,
  onCancel,
  isSubmitting,
}) {
  const {
    formData,
    canAssignSystemRole,
    loadingEmployees,
    employeeClasses,
    employmentTypes,
    managerOptions,
    showEmailError,
    missingFields,
    isFormValid,
    handleChange,
    handleBlur,
    buildSubmissionPayload,
  } = useAddEmployeeForm({ departments });
  const [dateOpen, setDateOpen] = useState(false);

  const selectedDate = formData.start_date
    ? new Date(`${formData.start_date}T00:00:00`)
    : undefined;
  const hasValidDate = Boolean(selectedDate && !isNaN(selectedDate.getTime()));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    onSubmit(buildSubmissionPayload());
  };

  const missingSummary =
    missingFields.length > 3
      ? `${missingFields.slice(0, 3).join(", ")} +${missingFields.length - 3} more`
      : missingFields.join(", ");

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden"
    >
      <div className="p-5 sm:p-6 space-y-5">
        {/* Row 1: Identity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabelRow htmlFor="full_name" label="Full Name" required />
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) => handleChange("full_name", e.target.value)}
              onBlur={() => handleBlur("full_name")}
              placeholder="e.g. Jane Doe"
              required
              className={CONTROL}
            />
          </div>

          <div className="space-y-1.5">
            <FieldLabelRow htmlFor="email" label="Work Email" required />
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              placeholder="jane@company.com"
              required
              className={`${CONTROL} ${
                showEmailError ? "border-rose-300 focus:border-rose-400 focus:ring-rose-500/10" : ""
              }`}
            />
            {showEmailError && (
              <p className="text-xs text-rose-600">Enter a valid work email address.</p>
            )}
          </div>
        </div>

        {/* Row 2: Role & Department */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabelRow htmlFor="job_title" label="Job Title" required />
            <Input
              id="job_title"
              value={formData.job_title}
              onChange={(e) => handleChange("job_title", e.target.value)}
              onBlur={() => handleBlur("job_title")}
              placeholder="e.g. Software Engineer"
              required
              className={CONTROL}
            />
          </div>

          <div className="space-y-1.5">
            <FieldLabelRow htmlFor="department_id" label="Department" required />
            <Select
              value={formData.department_id}
              onValueChange={(value) => handleChange("department_id", value)}
            >
              <SelectTrigger id="department_id" className={CONTROL}>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 3: Classification */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabelRow htmlFor="employeeClass" label="Employment Class" required />
            <Select
              value={formData.employeeClass}
              onValueChange={(value) => handleChange("employeeClass", value)}
            >
              <SelectTrigger id="employeeClass" className={CONTROL}>
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                {employeeClasses.map((cls) => (
                  <SelectItem key={cls.value} value={cls.value}>
                    {cls.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <FieldLabelRow htmlFor="employment_type" label="Employment Type" />
            <Select
              value={formData.employment_type}
              onValueChange={(value) => handleChange("employment_type", value)}
            >
              <SelectTrigger id="employment_type" className={CONTROL}>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                {employmentTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 4: Start Date & Manager */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabelRow htmlFor="start_date" label="Start Date" required />
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  id="start_date"
                  onBlur={() => handleBlur("start_date")}
                  className={`${CONTROL} flex items-center justify-between text-left cursor-pointer`}
                >
                  <span className={hasValidDate ? "text-slate-900" : "text-slate-400"}>
                    {hasValidDate ? format(selectedDate, "MMM d, yyyy") : "Select start date"}
                  </span>
                  <CalendarIcon className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="w-auto p-0 rounded-xl border-slate-200 shadow-lg bg-white"
              >
                <Calendar
                  mode="single"
                  selected={hasValidDate ? selectedDate : undefined}
                  onSelect={(date) => {
                    if (date) {
                      handleChange("start_date", format(date, "yyyy-MM-dd"));
                      setDateOpen(false);
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-1.5">
            <FieldLabelRow htmlFor="manager_id" label="Reports To (Manager)" hint="Optional" />
            <Select
              value={formData.manager_id || "none"}
              onValueChange={(value) => handleChange("manager_id", value === "none" ? "" : value)}
              disabled={loadingEmployees}
            >
              <SelectTrigger id="manager_id" className={CONTROL}>
                <SelectValue
                  placeholder={
                    loadingEmployees
                      ? "Loading managers..."
                      : managerOptions.length === 0
                      ? "No managers found"
                      : "Select manager"
                  }
                />
              </SelectTrigger>
              <SelectContent className="text-sm">
                <SelectItem value="none">No manager selected</SelectItem>
                {managerOptions.map((mgr) => (
                  <SelectItem key={mgr.value} value={mgr.value}>
                    {mgr.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 5: Onboarding & Access */}
        <div className="pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`space-y-1.5 ${canAssignSystemRole ? "" : "md:col-span-2"}`}>
            <FieldLabelRow htmlFor="template_id" label="Onboarding Template" hint="Optional" />
            <Select
              value={formData.template_id || "none"}
              onValueChange={(value) => handleChange("template_id", value === "none" ? "" : value)}
            >
              <SelectTrigger id="template_id" className={CONTROL}>
                <SelectValue placeholder="Choose a template" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                <SelectItem value="none">No template</SelectItem>
                {templates.map((template) => {
                  const deptLabel = template.department || template.role_type || "All Departments";
                  const taskSuffix =
                    template.taskCount > 0
                      ? ` · ${template.taskCount} ${template.taskCount === 1 ? "task" : "tasks"}`
                      : "";
                  return (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name} ({deptLabel}
                      {taskSuffix})
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {canAssignSystemRole && (
            <div className="space-y-1.5">
              <FieldLabelRow htmlFor="system_role" label="System Role" hint="Super Admin only" />
              <Select
                value={formData.role || "EMPLOYEE"}
                onValueChange={(value) => handleChange("role", value)}
              >
                <SelectTrigger id="system_role" className={CONTROL}>
                  <SelectValue placeholder="Select system role" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  <SelectItem value="EMPLOYEE">Employee (Standard Access)</SelectItem>
                  <SelectItem value="HR_ADMIN">HR Admin (Workforce &amp; Leave Management)</SelectItem>
                  <SelectItem value="FINANCE_ADMIN">Finance Admin (Payroll &amp; Expenses)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between gap-4">
        <div className="text-xs text-slate-500 hidden sm:flex items-center gap-2 min-w-0">
          {isFormValid ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>Ready to create &amp; send invite</span>
            </>
          ) : (
            <span className="truncate">Missing: {missingSummary}</span>
          )}
        </div>
        <div className="flex items-center gap-2.5 ml-auto">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="h-9 px-4 text-xs font-semibold text-slate-700 border-slate-200 hover:bg-white rounded-lg cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={!isFormValid || isSubmitting}
            className="h-9 px-5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? "Creating..." : "Create & Send Invite"}
          </Button>
        </div>
      </div>
    </form>
  );
}
