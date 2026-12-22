import React, { useEffect, useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckCircle2, Loader2 } from 'lucide-react';
import DocumentPreviewDialog from '@/components/documents/DocumentPreviewDialog';
import { EmployeeAvatar } from './ApprovalsUIComponents';
import TaskReviewItem from './TaskReviewItem';

const EMPTY_PREVIEW = { docs: [], index: null };

export default function TaskReviewDialog({
  open,
  onOpenChange,
  employee,
  completedTasks = [],
  onApproveTasks,
  isApproving = false,
  onReturnTask,
  isReturningTask = false,
}) {
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  const [previewState, setPreviewState] = useState(EMPTY_PREVIEW);

  // Stable key so parent re-renders (new array refs) don't wipe the user's selection.
  const taskIdsKey = completedTasks.map((t) => String(t.id || t._id)).join('|');

  // Auto-select all tasks when the drawer opens / the task set changes.
  useEffect(() => {
    if (open) {
      setSelectedTaskIds(taskIdsKey ? taskIdsKey.split('|').filter(Boolean) : []);
    } else {
      setPreviewState(EMPTY_PREVIEW);
    }
  }, [open, taskIdsKey]);

  // Close cleanly when the last task has been approved/returned.
  useEffect(() => {
    if (open && completedTasks.length === 0) onOpenChange(false);
  }, [open, completedTasks.length, onOpenChange]);

  const total = completedTasks.length;
  const allSelected = total > 0 && selectedTaskIds.length === total;

  const handleToggleSelectAll = (checked) => {
    setSelectedTaskIds(
      checked ? completedTasks.map((t) => String(t.id || t._id)).filter(Boolean) : []
    );
  };

  const handleToggleTask = (taskId, checked) => {
    setSelectedTaskIds((prev) =>
      checked ? Array.from(new Set([...prev, taskId])) : prev.filter((id) => id !== taskId)
    );
  };

  const handleReturn = async ({ taskId, notes }) => {
    await onReturnTask({ taskId, notes });
    setSelectedTaskIds((prev) => prev.filter((id) => id !== taskId));
  };

  const handleApprove = () => {
    if (selectedTaskIds.length === 0) return;
    onApproveTasks(
      { employeeId: employee?.id || employee?._id, taskIds: selectedTaskIds },
      { onSuccess: () => onOpenChange(false) }
    );
  };

  const department = employee?.department?.name || employee?.departmentName;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="sm:max-w-xl w-full max-w-[100vw] p-0 gap-0 flex flex-col h-full bg-white border-l border-slate-200/90"
      >
        <SheetHeader className="px-6 py-5 pr-14 border-b border-slate-100 text-left space-y-3 shrink-0">
          <div className="flex items-center gap-3">
            <EmployeeAvatar name={employee?.fullName} size="lg" />
            <div className="min-w-0">
              <SheetTitle className="font-heading text-base font-semibold text-slate-900 truncate">
                {employee?.fullName || 'Employee'}
              </SheetTitle>
              <SheetDescription className="text-xs text-slate-500 truncate">
                {[employee?.jobTitle, department].filter(Boolean).join(' · ') ||
                  'Onboarding submissions'}
              </SheetDescription>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            {total} {total === 1 ? 'task' : 'tasks'} awaiting review. Approve, or return a task with a
            note.
          </p>
        </SheetHeader>

        {total > 1 && (
          <div className="flex items-center justify-between px-6 py-2.5 border-b border-slate-100 bg-slate-50/60 text-xs text-slate-600 shrink-0">
            <label className="flex items-center gap-2 cursor-pointer select-none font-medium">
              <Checkbox
                checked={allSelected}
                onCheckedChange={handleToggleSelectAll}
                aria-label="Select all tasks"
              />
              <span>Select all</span>
            </label>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {selectedTaskIds.length} of {total} selected
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {completedTasks.map((task) => {
            const taskId = String(task.id || task._id);
            return (
              <TaskReviewItem
                key={taskId}
                task={task}
                isChecked={selectedTaskIds.includes(taskId)}
                onToggle={handleToggleTask}
                onPreviewFile={(docs, index) => setPreviewState({ docs, index })}
                onReturn={onReturnTask ? handleReturn : undefined}
                isReturning={isReturningTask}
              />
            );
          })}
        </div>

        <div className="px-6 py-3.5 border-t border-slate-100 bg-white flex items-center justify-between gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isApproving}
            className="h-9 px-4 text-xs rounded-lg border-slate-200 text-slate-700 cursor-pointer"
          >
            Close
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleApprove}
            disabled={isApproving || selectedTaskIds.length === 0}
            className="h-9 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            {isApproving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span>
              {isApproving
                ? 'Approving...'
                : allSelected
                ? `Approve All (${selectedTaskIds.length})`
                : `Approve Selected (${selectedTaskIds.length})`}
            </span>
          </Button>
        </div>

        <DocumentPreviewDialog
          documents={previewState.docs}
          activeIndex={previewState.index}
          onClose={() => setPreviewState(EMPTY_PREVIEW)}
          onNavigate={(index) => setPreviewState((prev) => ({ ...prev, index }))}
        />
      </SheetContent>
    </Sheet>
  );
}
