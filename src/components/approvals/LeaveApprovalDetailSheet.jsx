import React, { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Check, CheckCircle2, Clock, Eye, FileText, Loader2, XCircle } from 'lucide-react';
import DocumentPreviewDialog from '@/components/documents/DocumentPreviewDialog';
import { EmployeeAvatar, formatRelativeAge, safeDate } from './ApprovalsUIComponents';
import { buildLeaveStageSteps, getHandoverUrl, getReliefStatus } from './leaveApprovalHelpers';

const RELIEF_BADGE = {
  CONFIRMED: { label: 'Handover confirmed', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200/80' },
  REJECTED: { label: 'Handover declined', cls: 'text-rose-700 bg-rose-50 border-rose-200/80' },
  PENDING: { label: 'Awaiting confirmation', cls: 'text-amber-700 bg-amber-50 border-amber-200/80' },
};

/** Compact "1 ✓ · 2 ● · 3" stepper used in list rows. */
export function LeaveStageDots({ steps }) {
  if (!steps?.length || steps.length < 2) return null;
  return (
    <span className="inline-flex items-center gap-1" aria-label="Approval progress">
      {steps.map((s) => (
        <span
          key={s.index}
          title={`${s.label}${s.status === 'done' ? ' · approved' : s.status === 'current' ? ' · pending' : ''}`}
          className={`w-4 h-4 rounded-full text-[9px] font-semibold flex items-center justify-center border ${
            s.status === 'done'
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : s.status === 'current'
              ? 'bg-white border-slate-900 text-slate-900'
              : 'bg-white border-slate-200 text-slate-400'
          }`}
        >
          {s.status === 'done' ? <Check className="w-2.5 h-2.5" /> : s.index + 1}
        </span>
      ))}
    </span>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-800">{children}</dd>
    </div>
  );
}

export default function LeaveApprovalDetailSheet({
  leave,
  access,
  employeeName,
  department,
  onClose,
  onAction,
  isApproving = false,
}) {
  const [previewDoc, setPreviewDoc] = useState(null);
  if (!leave) return null;

  const steps = buildLeaveStageSteps(leave);
  const reliefName =
    leave.reliefOfficerId?.fullName || leave.reliefOfficerId?.name || leave.relief_officer_name;
  const relief = RELIEF_BADGE[getReliefStatus(leave)] || RELIEF_BADGE.PENDING;
  const handoverNote = leave.handoverNote || leave.handover_note;
  const handoverUrl = getHandoverUrl(leave);
  const docs = [
    handoverUrl && { fileUrl: handoverUrl, title: 'Handover Document', category: 'Leave Handover' },
    leave.attachmentUrl && {
      fileUrl: leave.attachmentUrl,
      title: 'Supporting Attachment',
      category: 'Leave Attachment',
    },
  ].filter(Boolean);

  return (
    <Sheet open={Boolean(leave)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="sm:max-w-lg w-full max-w-[100vw] p-0 gap-0 flex flex-col h-full bg-white border-l border-slate-200/90"
      >
        <SheetHeader className="px-6 py-5 pr-14 border-b border-slate-100 text-left space-y-0 shrink-0">
          <div className="flex items-center gap-3">
            <EmployeeAvatar name={employeeName} size="lg" />
            <div className="min-w-0">
              <SheetTitle className="font-heading text-base font-semibold text-slate-900 truncate">
                {employeeName}
              </SheetTitle>
              <SheetDescription className="text-xs text-slate-500 truncate">
                {[department, leave.leaveTypeName, formatRelativeAge(leave.createdAt)]
                  .filter(Boolean)
                  .join(' · ')}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <dl className="grid grid-cols-2 gap-4">
            <Field label="Dates">
              {safeDate(leave.startDate)} → {safeDate(leave.endDate)}
            </Field>
            <Field label="Working days">
              {leave.totalDays} {leave.totalDays === 1 ? 'day' : 'days'}
            </Field>
          </dl>

          {leave.reason && (
            <Field label="Reason">
              <span className="whitespace-pre-wrap text-slate-700">{leave.reason}</span>
            </Field>
          )}

          <section className="space-y-2.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Approval chain
            </h4>
            <ol className="space-y-0">
              {steps.map((s, i) => (
                <li key={s.index} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold border ${
                        s.status === 'done'
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : s.status === 'current'
                          ? 'bg-white border-slate-900 text-slate-900'
                          : 'bg-white border-slate-200 text-slate-400'
                      }`}
                    >
                      {s.status === 'done' ? <Check className="w-3.5 h-3.5" /> : s.index + 1}
                    </span>
                    {i < steps.length - 1 && <span className="w-px flex-1 min-h-[16px] bg-slate-200" />}
                  </div>
                  <div className="pb-4 min-w-0">
                    <p className={`text-sm font-medium ${s.status === 'upcoming' ? 'text-slate-400' : 'text-slate-900'}`}>
                      {s.label}
                    </p>
                    <p className="text-xs text-slate-500">
                      {s.status === 'done'
                        ? `Approved${s.actorName ? ` by ${s.actorName}` : ''}${s.actedAt ? ` · ${formatRelativeAge(s.actedAt)}` : ''}`
                        : s.status === 'current'
                        ? 'Pending'
                        : 'Upcoming'}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {reliefName && (
            <section className="space-y-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Relief officer
              </h4>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-800 truncate">{reliefName}</span>
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${relief.cls}`}>
                  {relief.label}
                </span>
              </div>
              {handoverNote && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 whitespace-pre-wrap">
                  {handoverNote}
                </p>
              )}
            </section>
          )}

          {docs.length > 0 && (
            <section className="space-y-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Documents
              </h4>
              <div className="space-y-1.5">
                {docs.map((doc) => (
                  <button
                    key={doc.fileUrl}
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border border-slate-200/80 bg-white hover:bg-slate-50 text-left cursor-pointer transition-colors"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-800">
                      <FileText className="w-4 h-4 text-slate-400" />
                      {doc.title}
                    </span>
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-2 shrink-0">
          {access?.canApprove ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onAction({ leave, action: 'reject' })}
                className="h-9 px-4 text-xs rounded-lg text-rose-600 border-rose-200 hover:bg-rose-50 gap-1.5 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => onAction({ leave, action: 'approve' })}
                disabled={isApproving}
                className="h-9 px-4 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer"
              >
                {isApproving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Approve
              </Button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {access?.disabledReason || access?.statusLabel}
            </span>
          )}
        </div>

        <DocumentPreviewDialog
          document={previewDoc}
          open={Boolean(previewDoc)}
          onClose={() => setPreviewDoc(null)}
        />
      </SheetContent>
    </Sheet>
  );
}
