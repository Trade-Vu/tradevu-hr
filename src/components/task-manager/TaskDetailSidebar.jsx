import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Flag, User } from "lucide-react";
import { TASK_STATUS_CONFIG } from "@/constants/taskStatus";
import { priorityConfig } from "./taskManager.utils.jsx";

export default function TaskDetailSidebar({
  selectedTask,
  currentStatus,
  taskPriority,
  canEdit,
  allowPriorityEdit,
  needsUpload,
  taskType,
  onUpdateStatus,
  onUpdatePriority,
}) {
  return (
    <aside className="p-5 space-y-4 bg-slate-50/40 text-xs">
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
          Status
        </span>
        <Select
          value={currentStatus}
          onValueChange={(val) => onUpdateStatus(selectedTask, val)}
          disabled={!canEdit}
        >
          <SelectTrigger className="h-8 text-xs bg-white border-slate-200 rounded-lg cursor-pointer">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-slate-200 shadow-lg">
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

      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
          Task Owner
        </span>
        <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200/80">
          <div className="w-6 h-6 rounded-full bg-slate-900 text-white font-semibold flex items-center justify-center text-[10px] shrink-0">
            {selectedTask.assigned_to ? selectedTask.assigned_to.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-slate-800 truncate">
              {selectedTask.assigned_to || "Unassigned"}
            </p>
            {selectedTask.assignedRole && (
              <p className="text-[10px] text-slate-400 capitalize">
                {selectedTask.assignedRole.replace(/_/g, " ").toLowerCase()}
              </p>
            )}
          </div>
        </div>
      </div>

      {selectedTask.is_onboarding && selectedTask.employeeName && (
        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
            Onboarding Subject
          </span>
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-white border border-slate-200/80 text-slate-700 font-medium">
            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{selectedTask.employeeName}</span>
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
          Priority
        </span>
        {allowPriorityEdit ? (
          <Select
            value={selectedTask.priority || "medium"}
            onValueChange={(val) => onUpdatePriority(selectedTask, val)}
          >
            <SelectTrigger className="h-8 text-xs bg-white border-slate-200 rounded-lg cursor-pointer">
              <div className="flex items-center gap-2">
                <Flag className="w-3 h-3 text-slate-400" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-200 shadow-lg">
              {Object.entries(priorityConfig).map(([key, cfg]) => (
                <SelectItem key={key} value={key} className="text-xs cursor-pointer">
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                    <span>{cfg.label}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200/80">
            <span className={`w-2 h-2 rounded-full shrink-0 ${taskPriority.dot}`} />
            <span className="font-medium text-slate-700">{taskPriority.label}</span>
          </div>
        )}
      </div>

      <div className="space-y-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
          Due Date
        </span>
        <div className="flex items-center gap-2 text-slate-700 font-medium py-1">
          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            {selectedTask.due_date
              ? new Date(selectedTask.due_date).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "No deadline"}
          </span>
        </div>
      </div>

      {selectedTask.is_onboarding && (
        <div className="space-y-1 pt-2 border-t border-slate-200/70">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
            Requirement
          </span>
          <p className="text-slate-600 font-medium capitalize">
            {needsUpload ? "Document upload required" : taskType.replace(/_/g, " ")}
          </p>
        </div>
      )}
    </aside>
  );
}
