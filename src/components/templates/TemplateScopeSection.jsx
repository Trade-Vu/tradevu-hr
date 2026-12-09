import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Layers } from "lucide-react";

const FIELD_LABEL_CLASS = "text-xs font-medium text-slate-700";
const CONTROL_CLASS =
  "h-10 text-sm bg-white border-slate-200 rounded-lg px-3.5 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 placeholder:text-slate-400 transition-colors w-full";

export default function TemplateScopeSection({
  formData,
  setFormData,
  resolvedEmployeeClasses = [],
  resolvedEmploymentTypes = [],
  departments = [],
}) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-2xs space-y-5">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
          <Layers className="w-4 h-4" />
        </div>
        <h2 className="text-sm font-semibold text-slate-900 tracking-tight font-heading">
          Scope & Targeting
        </h2>
      </div>

      <div className="space-y-5">
        {/* Template Name */}
        <div className="space-y-1.5">
          <Label htmlFor="template-name" className={FIELD_LABEL_CLASS}>
            Template Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="template-name"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="e.g. Engineering Onboarding"
            required
            className={CONTROL_CLASS}
          />
        </div>

        {/* 3-Column Targeting Dropdown Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className={FIELD_LABEL_CLASS}>Employee Class</Label>
            <Select
              value={formData.employeeClass}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, employeeClass: val }))}
            >
              <SelectTrigger className={CONTROL_CLASS}>
                <SelectValue placeholder="All Employee Classes" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                <SelectItem value="All Classes">All Employee Classes</SelectItem>
                {resolvedEmployeeClasses.map((cls) => (
                  <SelectItem key={cls} value={cls}>
                    {cls}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className={FIELD_LABEL_CLASS}>Employment Type</Label>
            <Select
              value={formData.employmentType}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, employmentType: val }))}
            >
              <SelectTrigger className={CONTROL_CLASS}>
                <SelectValue placeholder="All Employment Types" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                <SelectItem value="All Types">All Employment Types</SelectItem>
                {resolvedEmploymentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className={FIELD_LABEL_CLASS}>Department</Label>
            {departments.length > 0 ? (
              <Select
                value={formData.department}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, department: val, role_type: val }))
                }
              >
                <SelectTrigger className={CONTROL_CLASS}>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  <SelectItem value="All Departments">All Departments</SelectItem>
                  {departments.map((dept) => {
                    const deptName = typeof dept === "string" ? dept : dept.name;
                    return (
                      <SelectItem key={deptName} value={deptName}>
                        {deptName}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id="template-department"
                value={formData.department}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, department: e.target.value, role_type: e.target.value }))
                }
                placeholder="All Departments"
                className={CONTROL_CLASS}
              />
            )}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label htmlFor="template-description" className={FIELD_LABEL_CLASS}>
            Description
          </Label>
          <Textarea
            id="template-description"
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Optional description..."
            rows={3}
            className="text-sm bg-white border-slate-200 rounded-lg p-3 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 placeholder:text-slate-400 transition-colors resize-none min-h-[84px]"
          />
        </div>
      </div>
    </div>
  );
}
