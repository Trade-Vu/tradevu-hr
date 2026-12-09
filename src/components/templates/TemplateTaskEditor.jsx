import React from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TASK_OWNER_ROLES } from "@/constants/onboardingTaskTypes";
import TaskInputFieldConfig from "./TaskInputFieldConfig";

const FIELD_LABEL = "text-xs font-medium text-slate-700";
const CONTROL =
  "h-10 text-sm bg-white border-slate-200 rounded-lg px-3.5 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 placeholder:text-slate-400 transition-colors w-full";

export default function TemplateTaskEditor({
  open,
  onClose,
  newTask,
  onChange,
  editingTaskIndex,
  onSave,
  isUploadingTemplate,
  onTemplateUpload,
  onRemoveTemplate,
}) {
  const isEditing = editingTaskIndex !== null;

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onSave();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[88vh] flex flex-col p-0 gap-0 rounded-2xl overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-hidden">
          <DialogHeader className="px-6 py-4 border-b border-slate-100 bg-white shrink-0">
            <DialogTitle className="text-base font-semibold text-slate-900 font-heading">
              {isEditing ? `Edit Task` : "Add Onboarding Task"}
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 overflow-y-auto space-y-5 bg-white flex-1">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="task-title" className={FIELD_LABEL}>
                Title <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="task-title"
                placeholder="e.g. Upload Signed Offer Letter"
                value={newTask.title}
                onChange={(e) => onChange("title", e.target.value)}
                required
                className={CONTROL}
              />
            </div>

            {/* Owner & Due Days */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className={FIELD_LABEL}>
                  Owner <span className="text-rose-500">*</span>
                </Label>
                <Select
                  value={newTask.assignedRole}
                  onValueChange={(val) => onChange("assignedRole", val)}
                >
                  <SelectTrigger className={CONTROL}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="text-sm">
                    <SelectItem value={TASK_OWNER_ROLES.EMPLOYEE}>Employee (New Hire)</SelectItem>
                    <SelectItem value={TASK_OWNER_ROLES.MANAGER}>Manager / Team Lead</SelectItem>
                    <SelectItem value={TASK_OWNER_ROLES.HR_ADMIN}>HR Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-due-offset" className={FIELD_LABEL}>
                  Due (Days from Hire)
                </Label>
                <Input
                  id="task-due-offset"
                  type="number"
                  min="1"
                  max="365"
                  value={newTask.deadline_days}
                  onChange={(e) => onChange("deadline_days", Math.max(1, parseInt(e.target.value) || 1))}
                  className={CONTROL}
                />
              </div>
            </div>

            {/* Instructions */}
            <div className="space-y-1.5">
              <Label htmlFor="task-description" className={FIELD_LABEL}>
                Instructions
              </Label>
              <Textarea
                id="task-description"
                placeholder="Optional guidance for completing this task..."
                value={newTask.description}
                onChange={(e) => onChange("description", e.target.value)}
                rows={2}
                className="text-sm bg-white border-slate-200 rounded-lg p-3 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 placeholder:text-slate-400 transition-colors resize-none"
              />
            </div>

            {/* Input Configuration */}
            <TaskInputFieldConfig
              task={newTask}
              onChange={onChange}
              isUploadingTemplate={isUploadingTemplate}
              onTemplateUpload={onTemplateUpload}
              onRemoveTemplate={onRemoveTemplate}
            />
          </div>

          <DialogFooter className="px-6 py-4 border-t border-slate-100 bg-white shrink-0 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 px-4 text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUploadingTemplate || !newTask.title?.trim()}
              className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-xs cursor-pointer"
            >
              {isEditing ? "Save Changes" : "Add Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
