import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar, CheckCircle2, CornerUpLeft, Loader2, MessageSquare, Paperclip } from 'lucide-react';
import { toTitleCase } from '@/lib/utils';
import { collectTaskSubmissions } from '@/components/task-manager/TaskDetailEvidence';
import { SINGLE_INPUT_SUBTYPES } from '@/constants/onboardingTaskTypes';
import { formatRelativeAge, safeDate } from './ApprovalsUIComponents';

function getResponseView(task, uploadedFiles) {
  const responseVal = task.responseValue;
  const isMulti = Array.isArray(responseVal) && responseVal.length > 0;
  const hasScalar =
    !Array.isArray(responseVal) &&
    responseVal !== undefined &&
    responseVal !== null &&
    String(responseVal).trim() !== '' &&
    !uploadedFiles.some((f) => String(f.fileName) === String(responseVal));
  const isDate = hasScalar && task.inputConfig?.subType === SINGLE_INPUT_SUBTYPES.DATE;
  const scalarText = isDate
    ? (() => {
        const parsed = safeDate(responseVal);
        return parsed && parsed !== 'N/A' ? parsed : String(responseVal);
      })()
    : String(responseVal ?? '');
  const label =
    task.inputConfig?.label || (isMulti ? 'Selected Choices' : isDate ? 'Submitted Date' : 'Response');
  return { responseVal, isMulti, hasScalar, scalarText, label };
}

export default function TaskReviewItem({
  task,
  isChecked,
  onToggle,
  onPreviewFile,
  onReturn,
  isReturning = false,
}) {
  const [returnOpen, setReturnOpen] = useState(false);
  const [returnNote, setReturnNote] = useState('');

  const taskId = String(task.id || task._id);
  const uploadedFiles = collectTaskSubmissions(task);
  const { responseVal, isMulti, hasScalar, scalarText, label } = getResponseView(task, uploadedFiles);
  const showAcknowledged = !isMulti && !hasScalar && uploadedFiles.length === 0;
  const taskNote = task.submissionComments || task.notes;
  const completedAge = formatRelativeAge(task.completedAt || task.submittedAt);

  const previewDocs = uploadedFiles.map((file, idx) => ({
    fileUrl: file.fileUrl,
    fileName: file.fileName || `Attachment #${idx + 1}`,
    fileType: file.fileType,
    title: file.fileName || `Attachment #${idx + 1}`,
    category: 'Task Submission',
  }));

  const handleSendBack = async (e) => {
    e.stopPropagation();
    try {
      await onReturn?.({ taskId, notes: returnNote });
      setReturnOpen(false);
      setReturnNote('');
    } catch {
      // toast handled by mutation
    }
  };

  return (
    <div
      onClick={() => onToggle(taskId, !isChecked)}
      className={`px-4 py-3.5 transition-colors cursor-pointer ${
        isChecked ? 'bg-slate-50' : 'bg-white hover:bg-slate-50/60'
      }`}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={isChecked}
          onCheckedChange={(checked) => onToggle(taskId, Boolean(checked))}
          onClick={(e) => e.stopPropagation()}
          className="mt-0.5"
          aria-label={`Select ${task.title}`}
        />
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 leading-snug">{task.title}</p>
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                <span>{toTitleCase(task.category || 'task')}</span>
                {completedAge && (
                  <>
                    <span>·</span>
                    <Calendar className="w-3 h-3" />
                    <span>Submitted {completedAge}</span>
                  </>
                )}
              </p>
            </div>
            {onReturn && !returnOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setReturnOpen(true);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 px-2 py-1 rounded-md hover:bg-white border border-transparent hover:border-slate-200 shrink-0 cursor-pointer transition-colors"
              >
                <CornerUpLeft className="w-3 h-3" />
                <span>Return</span>
              </button>
            )}
          </div>

          {task.description && (
            <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>
          )}

          {hasScalar && (
            <div className="px-3 py-2 bg-white rounded-lg border border-slate-200/80">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {label}
              </span>
              <p className="text-xs font-medium text-slate-900 whitespace-pre-wrap mt-0.5">{scalarText}</p>
            </div>
          )}

          {isMulti && (
            <div className="px-3 py-2 bg-white rounded-lg border border-slate-200/80 space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {label}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {responseVal.map((choice, idx) => (
                  <span
                    key={`${choice}-${idx}`}
                    className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 text-slate-800 border border-slate-200/70"
                  >
                    {String(choice)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {showAcknowledged && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" />
              Acknowledged
            </span>
          )}

          {uploadedFiles.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {uploadedFiles.map((file, i) => (
                <button
                  type="button"
                  key={file.fileUrl || i}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPreviewFile(previewDocs, i);
                  }}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors max-w-full cursor-pointer"
                >
                  <Paperclip className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate max-w-[220px]">{previewDocs[i].fileName}</span>
                </button>
              ))}
            </div>
          )}

          {taskNote && (
            <div className="flex items-start gap-1.5 px-3 py-2 bg-white rounded-lg border border-slate-100 text-xs text-slate-600">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <p className="italic">{taskNote}</p>
            </div>
          )}

          {returnOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="p-2.5 rounded-lg border border-slate-200 bg-white space-y-2 cursor-default"
            >
              <input
                autoFocus
                value={returnNote}
                onChange={(e) => setReturnNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendBack(e);
                  if (e.key === 'Escape') {
                    e.stopPropagation();
                    setReturnOpen(false);
                  }
                }}
                placeholder="Reason for revision (optional)"
                className="w-full h-8 px-2.5 text-xs rounded-md border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              <div className="flex justify-end gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2.5 text-[11px] text-slate-500 cursor-pointer"
                  onClick={() => {
                    setReturnOpen(false);
                    setReturnNote('');
                  }}
                  disabled={isReturning}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="h-7 px-2.5 text-[11px] font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-md gap-1 cursor-pointer"
                  onClick={handleSendBack}
                  disabled={isReturning}
                >
                  {isReturning ? <Loader2 className="w-3 h-3 animate-spin" /> : <CornerUpLeft className="w-3 h-3" />}
                  Send Back
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
