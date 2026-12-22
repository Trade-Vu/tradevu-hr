import React, { useEffect, useMemo, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, FileText, Layers } from "lucide-react";
import DocumentPreviewDialog from "@/components/documents/DocumentPreviewDialog";
import { TASK_STATUSES, TASK_STATUS_CONFIG, normalizeTaskStatus } from "@/constants/taskStatus";
import { TASK_INPUT_TYPES, SINGLE_INPUT_SUBTYPES, COMPLETION_RULES } from "@/constants/onboardingTaskTypes";
import { priorityConfig } from "./taskManager.utils.jsx";
import TaskDetailEvidence, { collectTaskSubmissions } from "./TaskDetailEvidence";
import TaskDetailSubmissions from "./TaskDetailSubmissions";
import TaskDetailSidebar from "./TaskDetailSidebar";

export { collectTaskSubmissions };

export default function TaskDetailSheet({
  selectedTask,
  onClose,
  onUpdateStatus,
  onUpdatePriority,
  onSubmitTask,
  currentUser,
  canChangePriority = false,
}) {
  const uploadedFiles = useMemo(() => collectTaskSubmissions(selectedTask), [selectedTask]);
  const [previewTemplate, setPreviewTemplate] = useState(null);

  useEffect(() => {
    setPreviewTemplate(null);
  }, [selectedTask]);

  if (!selectedTask) return null;

  const canEdit = selectedTask.canEdit !== false;
  const isTaskOwner = Boolean(
    selectedTask.isAssignedToCurrentUser || selectedTask.ownerCategory === "mine"
  );
  const allowPriorityEdit = Boolean(canChangePriority && canEdit && !isTaskOwner);
  const currentStatus = normalizeTaskStatus(selectedTask.status, Boolean(selectedTask.isCompleted));
  const statusConfig = TASK_STATUS_CONFIG[currentStatus] || TASK_STATUS_CONFIG[TASK_STATUSES.TODO];
  const taskPriority = priorityConfig[selectedTask.priority] || priorityConfig.medium;

  const taskType = selectedTask.taskType || TASK_INPUT_TYPES.CHECKBOX;
  const config = selectedTask.inputConfig || {};
  const needsUpload =
    selectedTask.is_onboarding &&
    (Boolean(selectedTask.isUploadRequired) ||
      taskType === TASK_INPUT_TYPES.FILE_UPLOAD ||
      taskType === TASK_INPUT_TYPES.DOCUMENT_SIGNING);
  const needsInput = selectedTask.is_onboarding && taskType === TASK_INPUT_TYPES.INPUT;
  const multiSelectOptions = Array.isArray(config.options) ? config.options : [];
  const needsMultiSelect =
    selectedTask.is_onboarding &&
    taskType === TASK_INPUT_TYPES.MULTI_SELECT &&
    multiSelectOptions.length > 0;
  const needsCheckbox = Boolean(
    selectedTask.is_onboarding &&
      (taskType === TASK_INPUT_TYPES.CHECKBOX ||
        taskType === TASK_INPUT_TYPES.ASSET_CONFIRMATION)
  );
  const canSubmit = Boolean(canEdit && isTaskOwner);
  const isTaskCompleted =
    currentStatus === TASK_STATUSES.DONE || Boolean(selectedTask.isCompleted);

  const inputLabel =
    config.label ||
    config.fieldLabel ||
    (needsUpload
      ? "Required Document Upload"
      : needsCheckbox
      ? selectedTask.title
      : "Required Information");
  const inputPlaceholder = config.placeholder || "Enter your response...";
  const inputSubType = config.subType || SINGLE_INPUT_SUBTYPES.TEXT;
  const nextSubmitStatus =
    selectedTask.completionRule === COMPLETION_RULES.REQUIRES_HR_REVIEW
      ? TASK_STATUSES.REVIEW
      : TASK_STATUSES.DONE;

  return (
    <Sheet open={Boolean(selectedTask)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="sm:max-w-3xl w-full max-w-[100vw] p-0 flex flex-col h-full bg-white border-l border-slate-200/90 shadow-2xl overflow-hidden"
      >
        {/* Jira/Figma-style Top Bar */}
        <SheetHeader className="px-6 py-4 pr-14 border-b border-slate-100 bg-white shrink-0 text-left space-y-2.5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 min-w-0">
              <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">
                {selectedTask.is_onboarding
                  ? `Onboarding · ${selectedTask.employeeName || "Employee"}`
                  : selectedTask.projectName}
              </span>
            </div>

            {/* Clear Status Dropdown Pill */}
            <Select
              value={currentStatus}
              onValueChange={(val) => onUpdateStatus(selectedTask, val)}
              disabled={!canEdit}
            >
              <SelectTrigger
                aria-label="Task status"
                className={`h-8 w-auto min-w-[138px] gap-2 px-3 rounded-full text-xs font-semibold border cursor-pointer ${statusConfig.color}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end" className="rounded-xl border-slate-200 shadow-lg">
                {Object.entries(TASK_STATUS_CONFIG).map(([key, cfg]) => (
                  <SelectItem key={key} value={key} className="text-xs cursor-pointer">
                    <span className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                      <span>{cfg.title}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <SheetTitle className="font-heading text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
            {selectedTask.title}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Task preview, status controls, file uploads, and onboarding submission details for {selectedTask.title}
          </SheetDescription>
        </SheetHeader>

        {/* Jira/Figma Two-Column Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-[1fr_240px] divide-y md:divide-y-0 md:divide-x divide-slate-100">
          {/* Main Left Column */}
          <div className="p-6 space-y-6 min-w-0">
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Description
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {selectedTask.description || (
                  <span className="text-slate-400 italic">No instructions provided.</span>
                )}
              </p>
            </div>

            {selectedTask.templateUrl && (
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {selectedTask.templateName || "Reference Document"}
                    </p>
                    <p className="text-[11px] text-slate-500">Download &amp; complete before uploading</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewTemplate({
                      fileUrl: selectedTask.templateUrl,
                      fileName: selectedTask.templateName || "Reference Document",
                      title: selectedTask.templateName || "Reference Document",
                      category: "Reference Template",
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer transition-colors"
                >
                  <Eye className="w-3 h-3" />
                  <span>Preview</span>
                </button>
              </div>
            )}

            <TaskDetailSubmissions
              selectedTask={selectedTask}
              currentUser={currentUser}
              canEdit={canEdit}
              canSubmit={canSubmit}
              needsUpload={needsUpload}
              needsInput={needsInput}
              needsMultiSelect={needsMultiSelect}
              needsCheckbox={needsCheckbox}
              isTaskCompleted={isTaskCompleted}
              multiSelectOptions={multiSelectOptions}
              inputLabel={inputLabel}
              inputPlaceholder={inputPlaceholder}
              inputSubType={inputSubType}
              nextSubmitStatus={nextSubmitStatus}
              uploadedFilesCount={uploadedFiles.length}
              onSubmitTask={onSubmitTask}
            />

            <TaskDetailEvidence selectedTask={selectedTask} uploadedFiles={uploadedFiles} />
          </div>

          <TaskDetailSidebar
            selectedTask={selectedTask}
            currentStatus={currentStatus}
            taskPriority={taskPriority}
            canEdit={canEdit}
            allowPriorityEdit={allowPriorityEdit}
            needsUpload={needsUpload}
            taskType={taskType}
            onUpdateStatus={onUpdateStatus}
            onUpdatePriority={onUpdatePriority}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-3 shrink-0">
          <Button
            onClick={onClose}
            className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
          >
            Close
          </Button>
        </div>
      </SheetContent>

      <DocumentPreviewDialog
        document={previewTemplate}
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
      />
    </Sheet>
  );
}
