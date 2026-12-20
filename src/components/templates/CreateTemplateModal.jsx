import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const DEFAULT_EMPLOYMENT_TYPES = ["PERMANENT", "PROBATIONARY", "CONTRACT", "CONSULTANT"];
const DEFAULT_EMPLOYEE_CLASSES = [
  "INTERN",
  "TEAM MEMBER",
  "MID LEVEL TEAM MEMBER",
  "MID LEVEL MANAGER",
  "MANAGER",
  "SENIOR MANAGER",
  "EXECUTIVE MANAGER",
];

const EMPTY_FORM = {
  name: "",
  description: "",
  employeeClass: "All Classes",
  employmentType: "All Types",
  department: "All Departments",
};

export default function CreateTemplateModal({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
  orgData = null,
  departments = [],
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    if (open) setFormData(EMPTY_FORM);
  }, [open]);

  const resolvedEmploymentTypes =
    Array.isArray(orgData?.employmentTypes) && orgData.employmentTypes.length > 0
      ? orgData.employmentTypes.map((t) =>
          typeof t === "string" ? t.toUpperCase() : String(t?.name || "").toUpperCase()
        )
      : DEFAULT_EMPLOYMENT_TYPES;

  const resolvedEmployeeClasses =
    Array.isArray(orgData?.employeeClasses) && orgData.employeeClasses.length > 0
      ? orgData.employeeClasses.map((c) =>
          typeof c === "string" ? c.toUpperCase() : String(c?.name || c?.value || "").toUpperCase()
        )
      : DEFAULT_EMPLOYEE_CLASSES;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    onSubmit({
      name: formData.name.trim(),
      description: formData.description.trim(),
      department: formData.department || "All Departments",
      role_type: formData.department || "All Departments",
      employeeClass: formData.employeeClass || "All Classes",
      employmentType: formData.employmentType || "All Types",
      required_documents: [],
      assets: [],
      allowOnboardingWithoutStock: false,
      tasks: [],
    });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <DialogHeader className="px-6 py-4 border-b border-slate-100 text-left">
          <DialogTitle className="text-base font-semibold text-slate-900">
            New Onboarding Template
          </DialogTitle>
          <DialogDescription className="sr-only">
            Create an onboarding template and then open it to add tasks, equipment, and documents.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="create-template-name" className="text-xs font-medium text-slate-700">
              Template Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="create-template-name"
              placeholder="e.g. Engineering Onboarding"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              required
              autoFocus
              className="h-9 text-sm bg-white border-slate-200 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700">Class</Label>
              <Select
                value={formData.employeeClass}
                onValueChange={(val) => setFormData((prev) => ({ ...prev, employeeClass: val }))}
              >
                <SelectTrigger className="h-9 text-xs bg-white border-slate-200 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Classes">All Classes</SelectItem>
                  {resolvedEmployeeClasses.map((cls) => (
                    <SelectItem key={cls} value={cls}>
                      {cls}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700">Type</Label>
              <Select
                value={formData.employmentType}
                onValueChange={(val) => setFormData((prev) => ({ ...prev, employmentType: val }))}
              >
                <SelectTrigger className="h-9 text-xs bg-white border-slate-200 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Types">All Types</SelectItem>
                  {resolvedEmploymentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700">Department</Label>
              <Select
                value={formData.department}
                onValueChange={(val) => setFormData((prev) => ({ ...prev, department: val }))}
              >
                <SelectTrigger className="h-9 text-xs bg-white border-slate-200 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Departments">All Departments</SelectItem>
                  {departments.map((dept) => {
                    const name = dept.name || dept.departmentName || "";
                    if (!name) return null;
                    return (
                      <SelectItem key={dept._id || dept.id || name} value={name}>
                        {name}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-template-desc" className="text-xs font-medium text-slate-700">
              Description
            </Label>
            <Textarea
              id="create-template-desc"
              placeholder="Optional summary of who this template applies to..."
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              className="text-sm bg-white border-slate-200 rounded-lg resize-none"
            />
          </div>

          <DialogFooter className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="h-9 px-4 text-xs font-semibold rounded-lg border-slate-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !formData.name.trim()}
              className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer gap-1.5"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Create &amp; Add Tasks</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
