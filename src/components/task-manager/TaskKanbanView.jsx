import React, { useRef, useEffect, useCallback } from "react";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import { TASK_STATUS_CONFIG } from "@/constants/taskStatus";
import TaskCard from "./TaskCard";

export default function TaskKanbanView({
  tasksByStatus,
  onDragEnd,
  onSelectTask,
  selectedTaskIds = [],
  onToggleSelectTask,
}) {
  const scrollContainerRef = useRef(null);
  const isDraggingRef = useRef(false);
  const pointerXRef = useRef(0);
  const rafRef = useRef(null);

  const stopAutoScroll = useCallback(() => {
    isDraggingRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const stepAutoScroll = useCallback(() => {
    if (!isDraggingRef.current || !scrollContainerRef.current) return;
    const el = scrollContainerRef.current;
    const rect = el.getBoundingClientRect();
    const edgeThreshold = 110;
    const maxSpeed = 14;
    const x = pointerXRef.current;

    if (x > 0) {
      if (x < rect.left + edgeThreshold) {
        const ratio = Math.min(1, (rect.left + edgeThreshold - x) / edgeThreshold);
        el.scrollLeft -= Math.ceil(maxSpeed * ratio);
      } else if (x > rect.right - edgeThreshold) {
        const ratio = Math.min(1, (x - (rect.right - edgeThreshold)) / edgeThreshold);
        el.scrollLeft += Math.ceil(maxSpeed * ratio);
      }
    }
    rafRef.current = requestAnimationFrame(stepAutoScroll);
  }, []);

  useEffect(() => {
    const handlePointerMove = (e) => {
      pointerXRef.current = e.clientX;
    };
    const handlePointerUp = () => stopAutoScroll();

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("mousemove", handlePointerMove);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("mousemove", handlePointerMove);
      stopAutoScroll();
    };
  }, [stopAutoScroll]);

  const handleDragStart = () => {
    isDraggingRef.current = true;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(stepAutoScroll);
    }
  };

  const handleDragEnd = (result) => {
    stopAutoScroll();
    onDragEnd?.(result);
  };

  return (
    <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto pb-4 [scrollbar-width:thin] [scrollbar-color:theme(colors.slate.300)_transparent] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-slate-300"
      >
        {Object.entries(TASK_STATUS_CONFIG).map(([status, config]) => {
          const columnTasks = tasksByStatus[status] || [];

          return (
            <div
              key={status}
              className="flex flex-col bg-slate-50/70 rounded-xl p-3 sm:p-3.5 h-[calc(100vh-250px)] min-h-[480px] max-h-[780px] border border-slate-200/80 transition-colors w-[300px] shrink-0 shadow-2xs"
            >
              {/* Pinned Column Header */}
              <div className="flex items-center justify-between mb-3 px-1 shrink-0">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${config.dot || "bg-slate-400"}`} />
                  <h3 className="font-semibold text-slate-900 text-sm tracking-tight font-heading">
                    {config.title}
                  </h3>
                  <span className={`text-[11px] font-semibold px-2 py-0.2 rounded-full border ${config.color} tabular-nums`}>
                    {columnTasks.length}
                  </span>
                </div>
              </div>

              {/* Independently scrollable card droppable container */}
              <Droppable droppableId={status}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 overflow-y-auto overflow-x-hidden space-y-2.5 pr-1 -mr-1 transition-colors rounded-lg p-1 [scrollbar-width:thin] [scrollbar-color:theme(colors.slate.200)_transparent] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-slate-300 ${
                      snapshot.isDraggingOver ? "bg-slate-100/90 ring-1 ring-slate-300" : ""
                    }`}
                  >
                    {columnTasks.map((task, index) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        index={index}
                        onSelectTask={onSelectTask}
                        isSelected={selectedTaskIds.includes(task.id)}
                        onToggleSelect={onToggleSelectTask}
                      />
                    ))}
                    {provided.placeholder}

                    {columnTasks.length === 0 && (
                      <div className="h-28 border border-dashed border-slate-200 rounded-xl flex items-center justify-center text-center p-3 text-slate-400">
                        <p className="text-xs font-medium">No tasks in {config.title}</p>
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
