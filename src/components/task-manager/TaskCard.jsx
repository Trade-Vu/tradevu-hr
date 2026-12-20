import React from "react";
import { Draggable } from "@hello-pangea/dnd";
import { FileText, UploadCloud, Check, CheckCircle2, User } from "lucide-react";
import { priorityConfig, getDueBadge } from "./taskManager.utils.jsx";

function getOwnershipPill(task) {
  if (!task.is_onboarding) {
    return {
      label: task.projectName || "Task",
      className: "bg-slate-100 text-slate-600 border-slate-200/70",
    };
  }
  if (task.ownerCategory === "mine") {
    return {
      label: "Your Task",
      className: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    };
  }
  if (task.ownerCategory === "manager") {
    return {
      label: "Manager Task",
      className: "bg-blue-50 text-blue-700 border-blue-200/80",
    };
  }
  if (task.ownerCategory === "hr") {
    return {
      label: "HR Task",
      className: "bg-amber-50 text-amber-800 border-amber-200/80",
    };
  }
  return {
    label: "Employee Task",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  };
}

export default function TaskCard({
  task,
  index,
  onSelectTask,
  isSelected = false,
  onToggleSelect,
}) {
  const priority = priorityConfig[task.priority] || priorityConfig.medium;
  const ownership = getOwnershipPill(task);
  const needsUpload =
    Boolean(task.isUploadRequired) ||
    ["file_upload", "document_signing"].includes(task.taskType);

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onSelectTask(task)}
          className={`group bg-white rounded-xl border p-3.5 select-none transition-all cursor-pointer flex flex-col gap-2.5 ${
            isSelected
              ? "border-slate-900 ring-2 ring-slate-900/10 bg-slate-50/40 shadow-sm"
              : "border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300"
          } ${
            snapshot.isDragging
              ? "shadow-2xl scale-[1.02] border-slate-400 ring-1 ring-slate-900/10 z-50"
              : ""
          }`}
          style={provided.draggableProps.style}
        >
          {/* Top Meta: Checkbox, Clear Ownership Pill & Priority */}
          <div className="flex items-center justify-between gap-1.5 text-[10px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSelect(task.id);
                }}
                className={`w-4 h-4 rounded flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? "bg-slate-900 text-white"
                    : "border border-slate-300 group-hover:border-slate-400 bg-white"
                }`}
                title={isSelected ? "Deselect task" : "Select task"}
              >
                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </button>

              <span
                className={`px-2 py-0.5 rounded-full font-semibold border truncate max-w-[140px] ${ownership.className}`}
              >
                {ownership.label}
              </span>
            </div>

            <span className={`px-1.5 py-0.5 rounded-full font-semibold border shrink-0 ${priority.badge}`}>
              {priority.label}
            </span>
          </div>

          {/* Task Title + Subject Context */}
          <div className="space-y-1">
            <h4 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-slate-950">
              {task.title}
            </h4>
            {task.is_onboarding && task.employeeName && (
              <p className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <User className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">Onboarding: {task.employeeName}</span>
              </p>
            )}
          </div>

          {/* Description Preview */}
          {task.description && (
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Action Requirement & Submission State Chips */}
          {(needsUpload || (task.taskType && task.taskType !== "checkbox") || task.hasSubmission) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {needsUpload ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 bg-blue-50/70 border border-blue-200/60 px-2 py-0.5 rounded-md">
                  <UploadCloud className="w-3 h-3 text-blue-600" />
                  <span>{task.taskType === "document_signing" ? "Sign & upload" : "Upload required"}</span>
                </span>
              ) : (
                task.taskType &&
                task.taskType !== "checkbox" && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200/70 px-2 py-0.5 rounded-md capitalize">
                    <FileText className="w-3 h-3 text-slate-500" />
                    <span>{task.taskType.replace(/_/g, " ")}</span>
                  </span>
                )
              )}

              {task.hasSubmission && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-md">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Submitted</span>
                </span>
              )}
            </div>
          )}

          {/* Footer: Due Date & Owner */}
          <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100 gap-2">
            {getDueBadge(task.due_date, task.status)}

            {task.assigned_to && (
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-700 shrink-0"
                  title={`Owner: ${task.assigned_to}`}
                >
                  {task.assigned_to.charAt(0).toUpperCase()}
                </div>
                <span className="text-[11px] text-slate-500 font-medium truncate max-w-[100px]">
                  {task.assigned_to}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
