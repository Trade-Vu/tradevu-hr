import React, { useState, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { onboardingApi } from "@/api/onboarding.api";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin } from "@/lib/roleUtils";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Plus,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  BookTemplate,
  FileText,
  ExternalLink,
  UploadCloud,
} from "lucide-react";
import { format } from "date-fns";
import AddTaskDialog from "./AddTaskDialog";
import AssignTemplateDialog from "./AssignTemplateDialog";
import TaskDetailSheet, { collectTaskSubmissions } from "@/components/task-manager/TaskDetailSheet";
import { TASK_STATUSES, normalizeTaskStatus } from "@/constants/taskStatus";
import { queryKeys } from "@/constants/queryKeys";

const priorityColors = {
  low: "bg-slate-100 text-slate-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
  urgent: "bg-rose-100 text-rose-800",
};

function TaskSubmissionSummary({ task }) {
  const files = collectTaskSubmissions(task);
  const responseMatchesFile =
    task.responseValue && files.some((f) => String(f.fileName) === String(task.responseValue));
  const hasTextResponse =
    task.responseValue !== undefined &&
    task.responseValue !== null &&
    String(task.responseValue).trim() !== "" &&
    !responseMatchesFile;
  const hasNotes = Boolean(task.submissionComments || task.notes);

  if (!hasTextResponse && files.length === 0 && !hasNotes) return null;

  return (
    <div
      className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      {hasTextResponse && (
        <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50/70 border border-emerald-200/70 text-xs">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 block">
            Submitted Response
          </span>
          <span className="font-medium text-slate-900">
            {Array.isArray(task.responseValue) ? task.responseValue.join(", ") : String(task.responseValue)}
          </span>
        </div>
      )}

      {files.map((file, idx) => (
        <div
          key={file.fileUrl || idx}
          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
        >
          <span className="inline-flex items-center gap-1.5 min-w-0 font-medium text-slate-700">
            <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">{file.fileName}</span>
          </span>
          <a
            href={file.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 shrink-0"
          >
            <span>View</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      ))}

      {hasNotes && (
        <p className="text-[11px] text-slate-500">
          Note: {task.submissionComments || task.notes}
        </p>
      )}
    </div>
  );
}

export default function TaskManager({ tasks = [], employeeId, employee }) {
  const { user, viewMode } = useAuth();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const { data: templates = [] } = useQuery({
    queryKey: queryKeys.templates.all,
    queryFn: async () => {
      const res = await onboardingApi.getTemplates();
      return Array.isArray(res) ? res : (res?.data || []);
    },
  });

  const assignedTemplate = useMemo(() => {
    const tId = employee?.templateId || employee?.template_id || employee?.template?._id || employee?.template?.id;
    if (!tId || !templates.length) return null;
    return templates.find((t) => (t._id || t.id) === tId) || null;
  }, [employee, templates]);

  const { data: fetchedTasks = [] } = useQuery({
    queryKey: queryKeys.tasks.onboardingEmployee(employeeId),
    queryFn: async () => {
      if (!employeeId) return [];
      const res = await onboardingApi.getEmployeeTasks(employeeId);
      const list = Array.isArray(res) ? res : (res?.data || []);
      return list.map((t) => ({ ...t, id: t._id || t.id }));
    },
    enabled: !!employeeId,
  });

  const effectiveTasks = useMemo(
    () =>
      (fetchedTasks.length > 0 ? fetchedTasks : tasks).map((t) => {
        const assignedRole = String(t.requiredRole || t.assignedRole || "EMPLOYEE").toUpperCase();
        return {
          ...t,
          id: t._id || t.id,
          is_onboarding: true,
          employeeName: employee?.fullName || employee?.email || "Employee",
          assigned_to:
            assignedRole === "EMPLOYEE"
              ? employee?.fullName || "Employee"
              : assignedRole.replace(/_/g, " "),
          assignedRole,
          due_date: t.dueDate || t.deadline,
          canEdit: true,
          isAssignedToCurrentUser:
            assignedRole === "EMPLOYEE" &&
            Boolean(user?.employeeId && employeeId && String(user.employeeId) === String(employeeId)),
        };
      }),
    [fetchedTasks, tasks, employee, user?.employeeId, employeeId]
  );

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, data }) => {
      const canonicalStatus = data.status ? normalizeTaskStatus(data.status) : undefined;
      return await onboardingApi.updateTask(taskId, {
        ...data,
        ...(canonicalStatus ? { status: canonicalStatus } : {}),
      });
    },
    onSuccess: (_, variables) => {
      queryKeys.tasks.invalidateAll(queryClient, employeeId);
      queryClient.invalidateQueries({ queryKey: ["pendingApprovals"] });
      queryClient.refetchQueries({ queryKey: ["pendingApprovals"] });
      queryClient.invalidateQueries({ queryKey: ["pendingApprovalsCount"] });
      queryClient.refetchQueries({ queryKey: ["pendingApprovalsCount"] });
      setSelectedTask((prev) =>
        prev && prev.id === variables.taskId ? { ...prev, ...variables.data } : prev
      );
      toast.success("Task updated successfully");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update task");
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (taskData) => {
      const payload = {
        employeeId,
        title: taskData.title,
        description: taskData.description,
        category: taskData.department || taskData.category || "other",
        priority: taskData.priority || "medium",
        dueDate: taskData.deadline || undefined,
        status: TASK_STATUSES.TODO,
        taskType: taskData.taskType || "checkbox",
        assignedRole: taskData.assignedRole || "EMPLOYEE",
        requiredRole: taskData.assignedRole || "EMPLOYEE",
        completionRule: taskData.completionRule || "auto_on_submit",
        inputConfig: taskData.inputConfig,
        templateUrl: taskData.templateUrl,
        templateName: taskData.templateName,
        isUploadRequired: Boolean(taskData.isUploadRequired),
      };
      return await onboardingApi.createTask(payload);
    },
    onSuccess: () => {
      queryKeys.tasks.invalidateAll(queryClient, employeeId);
      setShowAddDialog(false);
      toast.success("Task created successfully");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to create task");
    },
  });

  const toggleTaskComplete = (task) => {
    const isCurrentlyDone = normalizeTaskStatus(task.status, Boolean(task.isCompleted)) === TASK_STATUSES.DONE;
    const newStatus = isCurrentlyDone ? TASK_STATUSES.TODO : TASK_STATUSES.DONE;
    updateTaskMutation.mutate({ taskId: task.id, data: { status: newStatus } });
  };

  const updateTaskStatus = (taskId, newStatus) => {
    updateTaskMutation.mutate({ taskId, data: { status: normalizeTaskStatus(newStatus) } });
  };

  const groupedTasks = {
    pending: effectiveTasks.filter((t) => {
      const s = normalizeTaskStatus(t.status, Boolean(t.isCompleted));
      return s === TASK_STATUSES.TODO;
    }),
    in_progress: effectiveTasks.filter((t) => {
      const s = normalizeTaskStatus(t.status, Boolean(t.isCompleted));
      return s === TASK_STATUSES.IN_PROGRESS || s === TASK_STATUSES.REVIEW;
    }),
    completed: effectiveTasks.filter(
      (t) => normalizeTaskStatus(t.status, Boolean(t.isCompleted)) === TASK_STATUSES.DONE
    ),
  };

  const renderColumnCard = (task, cardStyle, titleStyle) => (
    <Card
      key={task.id}
      onClick={() => setSelectedTask(task)}
      className={`${cardStyle} hover:shadow-md transition-shadow cursor-pointer`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div onClick={(e) => e.stopPropagation()}>
            <Checkbox
              checked={normalizeTaskStatus(task.status, Boolean(task.isCompleted)) === TASK_STATUSES.DONE}
              onCheckedChange={() => toggleTaskComplete(task)}
              className="mt-1"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className={`font-medium text-slate-900 mb-1 ${titleStyle}`}>{task.title}</h4>
            {task.description && <p className="text-sm text-slate-600 mb-2">{task.description}</p>}
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline" className={priorityColors[task.priority] || priorityColors.medium}>
                {task.priority || "medium"}
              </Badge>
              {task.assignedRole && (
                <Badge variant="outline" className="bg-white text-slate-600">
                  {task.assignedRole.replace(/_/g, " ")}
                </Badge>
              )}
              {task.isUploadRequired && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 flex items-center gap-1">
                  <UploadCloud className="w-3 h-3" />
                  Upload req.
                </Badge>
              )}
              {task.due_date && (
                <Badge variant="outline" className="flex items-center gap-1 bg-white">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(task.due_date), "MMM d")}
                </Badge>
              )}
            </div>

            <TaskSubmissionSummary task={task} />

            {normalizeTaskStatus(task.status, Boolean(task.isCompleted)) === TASK_STATUSES.TODO && (
              <Button
                size="sm"
                variant="ghost"
                className="mt-2 h-7 px-2 text-xs text-blue-600"
                onClick={(e) => {
                  e.stopPropagation();
                  updateTaskStatus(task.id, "in_progress");
                }}
              >
                Start Task
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Onboarding Tasks</h2>
          <p className="text-xs text-slate-500">
            Track milestones and review employee responses and uploaded documents.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAssignDialog(true)}
            className="border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer"
          >
            <BookTemplate className="w-4 h-4 text-slate-500" />
            <span>{assignedTemplate ? "Re-sync Template" : "Apply Template"}</span>
          </Button>
          <Button
            size="sm"
            onClick={() => setShowAddDialog(true)}
            className="gap-1.5 bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </Button>
        </div>
      </div>

      {/* Template Association Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <BookTemplate className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-800">
                {assignedTemplate ? `Track: ${assignedTemplate.name}` : "Onboarding Track: Custom / Ad-hoc"}
              </span>
              <Badge variant="outline" className="bg-white text-indigo-700 border-indigo-200 text-[10px] font-semibold py-0 h-4">
                v{assignedTemplate?.version || "1.0"}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {assignedTemplate
                ? "Milestones are linked to this template. Click any task below to view submissions or update status."
                : "Assign an onboarding template to populate standardized milestones."}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAssignDialog(true)}
          className="text-xs h-8 border-slate-200 hover:bg-white text-slate-700 font-medium shrink-0 cursor-pointer"
        >
          <BookTemplate className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
          {assignedTemplate ? "Re-sync Tasks" : "Assign Template"}
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold text-slate-900">Pending ({groupedTasks.pending.length})</h3>
          </div>
          <div className="space-y-3">
            {groupedTasks.pending.map((task) => renderColumnCard(task, "border-slate-200", ""))}
            {groupedTasks.pending.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-8">No pending tasks</p>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-slate-900">In Progress / Review ({groupedTasks.in_progress.length})</h3>
          </div>
          <div className="space-y-3">
            {groupedTasks.in_progress.map((task) => renderColumnCard(task, "border-blue-200 bg-blue-50/40", ""))}
            {groupedTasks.in_progress.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-8">No tasks in progress</p>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <h3 className="font-semibold text-slate-900">Completed ({groupedTasks.completed.length})</h3>
          </div>
          <div className="space-y-3">
            {groupedTasks.completed.map((task) => renderColumnCard(task, "border-green-200 bg-green-50/40", "line-through"))}
            {groupedTasks.completed.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-8">No completed tasks yet</p>
            )}
          </div>
        </div>
      </div>

      <TaskDetailSheet
        selectedTask={selectedTask}
        onClose={() => setSelectedTask(null)}
        onUpdateStatus={(task, status) =>
          updateTaskMutation.mutate({ taskId: task.id, data: { status } })
        }
        onUpdatePriority={(task, priority) =>
          updateTaskMutation.mutate({ taskId: task.id, data: { priority } })
        }
        onSubmitTask={(task, payload) =>
          updateTaskMutation.mutate({ taskId: task.id, data: payload })
        }
        currentUser={user}
        canChangePriority={viewMode !== "EMPLOYEE" && isAdmin(user)}
      />

      <AddTaskDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSubmit={(data) => createTaskMutation.mutate(data)}
        isSubmitting={createTaskMutation.isPending}
      />

      <AssignTemplateDialog
        open={showAssignDialog}
        onClose={() => setShowAssignDialog(false)}
        employeeId={employeeId}
        initialTemplateId={assignedTemplate?._id || assignedTemplate?.id || ""}
      />
    </div>
  );
}
