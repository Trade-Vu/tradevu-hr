// @ts-nocheck
import React, { useState, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin, isManager } from "@/lib/roleUtils";
import { toast } from "sonner";
import { TASK_STATUSES, normalizeTaskStatus } from "@/constants/taskStatus";
import { useTaskManager } from "@/hooks/useTaskManager";
import TaskControlBar from "@/components/task-manager/TaskControlBar";
import TaskKanbanView from "@/components/task-manager/TaskKanbanView";
import TaskDetailSheet from "@/components/task-manager/TaskDetailSheet";
import TaskBulkActionBar from "@/components/task-manager/TaskBulkActionBar";

export default function TaskManager() {
  const { user, viewMode: authViewMode } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [ownerScope, setOwnerScope] = useState("all"); // 'all' | 'mine' | 'team'
  const [selectedOwner, setSelectedOwner] = useState("all");
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);

  const {
    allTasks,
    tasksLoading,
    updateTaskMutation,
    bulkUpdateTasksMutation,
  } = useTaskManager({ user, selectedTask, setSelectedTask });

  const showTeamScope =
    authViewMode !== "EMPLOYEE" && (isAdmin(user) || isManager(user));
  const canChangePriority = authViewMode !== "EMPLOYEE" && isAdmin(user);

  const scopeCounts = useMemo(() => {
    let mine = 0;
    let team = 0;
    allTasks.forEach((task) => {
      if (task.ownerCategory === "mine") mine += 1;
      else team += 1;
    });
    return { all: allTasks.length, mine, team };
  }, [allTasks]);

  const ownerOptions = useMemo(() => {
    const map = new Map();
    allTasks.forEach((task) => {
      const label = task.assigned_to || "Unassigned";
      map.set(label, (map.get(label) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [allTasks]);

  const filteredTasks = useMemo(() => {
    return allTasks.filter((task) => {
      if (ownerScope === "mine" && task.ownerCategory !== "mine") return false;
      if (ownerScope === "team" && task.ownerCategory === "mine") return false;

      if (selectedOwner !== "all" && (task.assigned_to || "Unassigned") !== selectedOwner) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = task.title?.toLowerCase().includes(q);
        const matchesDesc = task.description?.toLowerCase().includes(q);
        const matchesOwner = task.assigned_to?.toLowerCase().includes(q);
        const matchesEmployee = task.employeeName?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesOwner && !matchesEmployee) return false;
      }

      return true;
    });
  }, [allTasks, ownerScope, selectedOwner, searchQuery]);

  const tasksByStatus = useMemo(() => {
    return {
      [TASK_STATUSES.TODO]: filteredTasks.filter((t) => normalizeTaskStatus(t.status) === TASK_STATUSES.TODO),
      [TASK_STATUSES.IN_PROGRESS]: filteredTasks.filter((t) => normalizeTaskStatus(t.status) === TASK_STATUSES.IN_PROGRESS),
      [TASK_STATUSES.REVIEW]: filteredTasks.filter((t) => normalizeTaskStatus(t.status) === TASK_STATUSES.REVIEW),
      [TASK_STATUSES.DONE]: filteredTasks.filter((t) => normalizeTaskStatus(t.status) === TASK_STATUSES.DONE),
    };
  }, [filteredTasks]);

  const handleToggleSelectTask = (taskId) => {
    setSelectedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const handleBulkMoveStatus = (newStatus) => {
    if (selectedTaskIds.length === 0) return;
    bulkUpdateTasksMutation.mutate(
      { taskIds: selectedTaskIds, newStatus },
      { onSuccess: () => setSelectedTaskIds([]) }
    );
  };

  const handleBulkChangePriority = (newPriority) => {
    if (!canChangePriority || selectedTaskIds.length === 0) return;
    const eligibleIds = selectedTaskIds.filter((id) => {
      const task = allTasks.find((t) => t.id === id);
      return task && !(task.ownerCategory === "mine" || task.isAssignedToCurrentUser);
    });
    if (eligibleIds.length === 0) {
      toast.error("You cannot change priority on tasks you own.");
      return;
    }
    bulkUpdateTasksMutation.mutate(
      { taskIds: eligibleIds, newPriority },
      { onSuccess: () => setSelectedTaskIds([]) }
    );
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const taskId = result.draggableId;
    const newStatus = normalizeTaskStatus(result.destination.droppableId);
    const task = allTasks.find((t) => t.id === taskId);

    if (task && normalizeTaskStatus(task.status) !== newStatus) {
      if (task.canEdit === false) {
        toast.error(
          `This task is assigned to ${String(task.assignedRole || "HR Admin").replace(/_/g, " ")} and cannot be moved by your role.`
        );
        return;
      }
      updateTaskMutation.mutate({ task, newStatus });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 mx-auto space-y-5 max-w-7xl font-sans text-slate-900 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Tasks
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track your onboarding actions and team progress across stages.
          </p>
        </div>
      </div>

      {/* Owner Filters */}
      <TaskControlBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        ownerScope={ownerScope}
        setOwnerScope={setOwnerScope}
        selectedOwner={selectedOwner}
        setSelectedOwner={setSelectedOwner}
        ownerOptions={ownerOptions}
        scopeCounts={scopeCounts}
        showTeamScope={showTeamScope}
      />

      {/* Board */}
      {tasksLoading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {Array(4)
            .fill(0)
            .map((_, i) => (
              <div
                key={i}
                className="bg-slate-50 rounded-xl p-3 border border-slate-200/60 animate-pulse space-y-3 w-[300px] shrink-0"
              >
                <div className="h-4 bg-slate-200 rounded w-1/2" />
                <div className="h-24 bg-white rounded-lg border border-slate-100" />
                <div className="h-24 bg-white rounded-lg border border-slate-100" />
              </div>
            ))}
        </div>
      ) : (
        <TaskKanbanView
          tasksByStatus={tasksByStatus}
          onDragEnd={handleDragEnd}
          onSelectTask={setSelectedTask}
          selectedTaskIds={selectedTaskIds}
          onToggleSelectTask={handleToggleSelectTask}
        />
      )}

      {/* Bulk Action Bar */}
      <TaskBulkActionBar
        selectedCount={selectedTaskIds.length}
        onClearSelection={() => setSelectedTaskIds([])}
        onBulkMoveStatus={handleBulkMoveStatus}
        onBulkChangePriority={handleBulkChangePriority}
        isPending={bulkUpdateTasksMutation.isPending}
        canChangePriority={canChangePriority}
      />

      {/* Jira/Figma Task Preview Drawer */}
      <TaskDetailSheet
        selectedTask={selectedTask}
        onClose={() => setSelectedTask(null)}
        onUpdateStatus={(task, newStatus) => updateTaskMutation.mutate({ task, newStatus })}
        onUpdatePriority={(task, newPriority) => updateTaskMutation.mutate({ task, newPriority })}
        onSubmitTask={(task, payload) =>
          updateTaskMutation.mutate({
            task,
            ...payload,
            newStatus: payload?.newStatus ?? payload?.status,
          })
        }
        currentUser={user}
        canChangePriority={canChangePriority}
      />
    </div>
  );
}
