import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import ApprovalStepsEditor from '@/components/approvals/ApprovalStepsEditor';
import LeaveQuotaExceptionsEditor from './LeaveQuotaExceptionsEditor';
import LeaveTargetingSection from './LeaveTargetingSection';
import LeaveDocumentRequirementSection from './LeaveDocumentRequirementSection';
import { DEFAULT_LEAVE_APPROVAL_STEPS } from '@/lib/approvalSteps';

function ToggleRow({ id, label, hint, checked, onCheckedChange }) {
  return (
    <div className="flex items-center justify-between gap-4 px-3.5 py-3">
      <div className="space-y-0.5 min-w-0">
        <Label htmlFor={id} className="text-sm font-medium text-slate-800 cursor-pointer">
          {label}
        </Label>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export default function LeaveTypeForm({
  isOpen,
  onOpenChange,
  formData,
  setFormData,
  onSubmit,
  onCancel,
  isPending,
  editingId,
  defaultChainLabel,
  employmentTypeOptions = [],
  employeeClassOptions = [],
  employees = [],
}) {
  const approvalMode = formData.approvalMode || 'default';

  const handleApprovalModeChange = (nextMode) => {
    setFormData((prev) => ({
      ...prev,
      approvalMode: nextMode,
      approvalSteps:
        nextMode === 'custom'
          ? prev.approvalSteps && prev.approvalSteps.length > 0
            ? prev.approvalSteps
            : DEFAULT_LEAVE_APPROVAL_STEPS
          : [],
    }));
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl p-0 flex flex-col h-full bg-white shadow-2xl overflow-hidden"
      >
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-slate-100 bg-white shrink-0 text-left">
          <SheetTitle className="text-lg font-semibold text-slate-900">
            {editingId ? 'Edit Leave Type' : 'New Leave Type'}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Configure leave category details, quota rules, and approval workflow.
          </SheetDescription>
        </SheetHeader>

        <form id="leave-type-form" onSubmit={onSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Basics & Quota */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="space-y-1.5 sm:col-span-6">
                <Label htmlFor="leave-name" className="text-xs font-medium text-slate-600">
                  Name *
                </Label>
                <Input
                  id="leave-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Annual Leave"
                  required
                  className="h-9 bg-white"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor="leave-code" className="text-xs font-medium text-slate-600">
                  Code
                </Label>
                <Input
                  id="leave-code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="annual"
                  className="h-9 bg-white"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor="leave-days" className="text-xs font-medium text-slate-600">
                  Days / yr *
                </Label>
                <Input
                  id="leave-days"
                  type="number"
                  min="0"
                  value={formData.daysPerYear}
                  onChange={(e) => setFormData({ ...formData, daysPerYear: e.target.value })}
                  className="h-9 bg-white tabular-nums"
                  required
                />
              </div>
            </div>

            <LeaveQuotaExceptionsEditor
              exceptions={formData.daysExceptions || []}
              onChange={(daysExceptions) => setFormData((prev) => ({ ...prev, daysExceptions }))}
              employeeClassOptions={employeeClassOptions}
              employmentTypeOptions={employmentTypeOptions}
              employees={employees}
              defaultDays={formData.daysPerYear}
            />
          </div>

          {/* Section 1 — Entitlement */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-0.5">
              Entitlement
            </p>
            <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100">
              <ToggleRow
                id="is-paid"
                label="Paid leave"
                checked={Boolean(formData.isPaid)}
                onCheckedChange={(checked) => setFormData({ ...formData, isPaid: checked })}
              />
              <ToggleRow
                id="is-proration-enabled"
                label="Prorated (confirmation year)"
                hint="Prorated by confirmed months in confirmation year."
                checked={Boolean(formData.isProrationEnabled)}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    isProrationEnabled: checked,
                  }))
                }
              />
              <ToggleRow
                id="is-accrual-enabled"
                label="Monthly accrual"
                hint="Earned proportionally each confirmed month."
                checked={Boolean(formData.isAccrualEnabled)}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    isAccrualEnabled: checked,
                    accrualType: checked ? 'MONTHLY' : 'ALL_AT_ONCE',
                  }))
                }
              />
              <LeaveTargetingSection formData={formData} setFormData={setFormData} />
            </div>
          </div>

          {/* Section 2 — Request Rules */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-0.5">
              Request Rules
            </p>
            <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100">
              <div className="px-3.5 py-3">
                <div className="flex items-center justify-between gap-4">
                  <Label
                    htmlFor="has-notice-period"
                    className="text-sm font-medium text-slate-800 cursor-pointer"
                  >
                    Advance notice
                  </Label>
                  <Switch
                    id="has-notice-period"
                    checked={Boolean(formData.hasNoticePeriod)}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({
                        ...prev,
                        hasNoticePeriod: checked,
                        noticePeriodDays: checked
                          ? prev.noticePeriodDays > 0
                            ? prev.noticePeriodDays
                            : 7
                          : 0,
                      }))
                    }
                  />
                </div>
                {formData.hasNoticePeriod && (
                  <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                    <Label htmlFor="notice-period-days" className="text-xs font-medium text-slate-700">
                      Required notice (days)
                    </Label>
                    <Input
                      id="notice-period-days"
                      type="number"
                      min="1"
                      value={formData.noticePeriodDays}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          noticePeriodDays: val === '' ? '' : Math.max(1, parseInt(val, 10) || 1),
                        }));
                      }}
                      placeholder="7"
                      className="h-8 w-24 text-right bg-white tabular-nums"
                      required
                    />
                  </div>
                )}
              </div>

              <ToggleRow
                id="requires-relief-officer"
                label="Relief officer"
                checked={formData.requiresReliefOfficer !== false}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    requiresReliefOfficer: checked,
                  }))
                }
              />

              <ToggleRow
                id="requires-handover"
                label="Handover note"
                checked={Boolean(
                  formData.requiresHandover || formData.handoverRequirement === 'COMPULSORY'
                )}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    requiresHandover: checked,
                    handoverRequirement: checked ? 'COMPULSORY' : 'OPTIONAL',
                  }))
                }
              />

              <LeaveDocumentRequirementSection formData={formData} setFormData={setFormData} />
            </div>
          </div>

          {/* Section 3 — Approval */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-0.5">
              Approval
            </p>
            <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100">
              <ToggleRow
                id="requires-approval"
                label="Requires approval"
                hint={formData.requiresApproval === false ? 'Auto-approved on submission.' : undefined}
                checked={Boolean(formData.requiresApproval)}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, requiresApproval: checked })
                }
              />

              {formData.requiresApproval && (
                <div className="px-3.5 py-3 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-slate-800">Workflow</span>
                    <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200/70">
                      {[
                        { value: 'default', label: 'Org default' },
                        { value: 'custom', label: 'Custom' },
                      ].map((option) => {
                        const isSelected = approvalMode === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => handleApprovalModeChange(option.value)}
                            className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-white text-slate-900 shadow-2xs font-medium'
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {approvalMode === 'custom' ? (
                    <ApprovalStepsEditor
                      steps={formData.approvalSteps}
                      onChange={(approvalSteps) =>
                        setFormData((prev) => ({ ...prev, approvalSteps }))
                      }
                      employees={employees}
                    />
                  ) : (
                    <p className="text-xs text-slate-500">{defaultChainLabel}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </form>

        <SheetFooter className="px-6 py-4 border-t border-slate-100 bg-white flex justify-end gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
            className="h-9 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            form="leave-type-form"
            type="submit"
            disabled={isPending}
            className="h-9 bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            {isPending ? 'Saving...' : editingId ? 'Save Changes' : 'Save Leave Type'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
