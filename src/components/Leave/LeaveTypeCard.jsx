import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatApprovalChain } from '@/lib/approvalSteps';
import { toTitleCase } from '@/lib/utils';

const getExceptionLabel = (ex) => {
  if (ex.subjectName) return ex.subjectName;
  if (ex.employmentType && ex.employmentType !== 'ALL') {
    const base = toTitleCase(ex.employmentType);
    return ex.subjectId && ex.subjectId !== 'ALL' ? `${base} (${toTitleCase(ex.subjectId)})` : base;
  }
  return toTitleCase(ex.subjectId || ex.category || 'Exception');
};

export default function LeaveTypeCard({
  leaveType,
  defaultChainLabel,
  canDelete,
  isDeleting,
  onEdit,
  onDelete,
}) {
  const lt = leaveType;
  const noticeDays = lt.noticePeriodDays || lt.noticeDaysRequired || 0;
  const hasNotice = Boolean(lt.hasNoticePeriod || noticeDays > 0);
  const isHandover = Boolean(lt.requiresHandover || lt.handoverRequirement === 'COMPULSORY');
  const isProrationEnabled =
    typeof lt.isProrationEnabled === 'boolean'
      ? lt.isProrationEnabled
      : /annual/i.test(lt.name || '') || String(lt.code || '').toLowerCase() === 'annual';
  const isAccrualEnabled = Boolean(lt.isAccrualEnabled || lt.accrualType === 'MONTHLY');
  const defaultDays = lt.defaultDays ?? lt.daysPerYear ?? 0;

  const approvalText =
    lt.requiresApproval === false
      ? 'Auto-approved'
      : lt.approvalSteps?.length
      ? formatApprovalChain(lt.approvalSteps)
      : defaultChainLabel;

  const policyTags = [];
  if (isProrationEnabled) policyTags.push('Prorated');
  if (isAccrualEnabled) policyTags.push('Monthly accrual');
  if (hasNotice) policyTags.push(`${noticeDays}d notice`);
  if (isHandover) policyTags.push('Handover');
  if (lt.requiresAttachment) {
    policyTags.push(lt.attachmentMinDays > 0 ? `Doc >${lt.attachmentMinDays}d` : 'Doc req.');
  }
  if (lt.requiresReliefOfficer === false) policyTags.push('No relief');
  if (lt.onlyConfirmed) policyTags.push('Confirmed only');
  if (Array.isArray(lt.applicableGenders) && lt.applicableGenders.length === 1) {
    policyTags.push(lt.applicableGenders[0] === 'FEMALE' ? 'Female only' : 'Male only');
  }
  if (Array.isArray(lt.employmentTypes) && lt.employmentTypes.length > 0) {
    policyTags.push(
      `${lt.employmentTypes.length} ${lt.employmentTypes.length === 1 ? 'type' : 'types'}`
    );
  }
  if (Array.isArray(lt.employeeClasses) && lt.employeeClasses.length > 0) {
    policyTags.push(
      `${lt.employeeClasses.length} ${lt.employeeClasses.length === 1 ? 'class' : 'classes'}`
    );
  }

  const exceptions = Array.isArray(lt.daysExceptions) ? lt.daysExceptions : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="h-full"
    >
      <Card className="group h-full flex flex-col rounded-xl border border-slate-200/90 bg-white transition-all duration-200 hover:border-slate-300 hover:shadow-md">
        <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <h4
                    className="font-semibold text-slate-900 text-[15px] leading-snug truncate"
                    title={lt.name}
                  >
                    {lt.name}
                  </h4>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                      lt.isPaid
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {lt.isPaid ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
                {lt.code && (
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400 uppercase tracking-wide truncate">
                    {lt.code}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(lt)}
                  className="h-7 w-7 p-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                  aria-label={`Edit ${lt.name}`}
                  title="Edit"
                >
                  <Edit className="w-3.5 h-3.5" />
                </Button>
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(lt)}
                    disabled={isDeleting}
                    className="h-7 w-7 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label={`Delete ${lt.name}`}
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {/* Quota + Approval */}
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-heading tracking-tight text-slate-900 tabular-nums">
                  {defaultDays}
                </span>
                <span className="text-xs text-slate-500 font-medium">days / yr</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 truncate" title={approvalText}>
                {lt.requiresApproval === false ? (
                  <span className="text-emerald-600 font-medium">Auto-approved</span>
                ) : (
                  approvalText
                )}
              </p>
            </div>
          </div>

          {/* Policy Strip */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
            {policyTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200/80"
              >
                {tag}
              </span>
            ))}
            {exceptions.map((ex, i) => (
              <span
                key={i}
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50/70 text-blue-700 border border-blue-200/80"
              >
                {getExceptionLabel(ex)}: {ex.days}d
              </span>
            ))}
            {policyTags.length === 0 && exceptions.length === 0 && (
              <span className="text-[11px] text-slate-400">Standard policy</span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
