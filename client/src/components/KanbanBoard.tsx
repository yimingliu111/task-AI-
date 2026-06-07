import { useState, useCallback } from 'react';
import {
  DndContext,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useTaskContext } from '../context/TaskContext';
import type { Task, TaskStatus } from '../types';
import { KanbanColumn } from './KanbanColumn';

const COLUMNS: { status: TaskStatus; title: string }[] = [
  { status: 'todo', title: '📌 待办' },
  { status: 'doing', title: '🚀 进行中' },
  { status: 'done', title: '✅ 已完成' },
];

export function KanbanBoard() {
  const { state, updateTaskStatus, deleteTask } = useTaskContext();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const tasksByStatus = (status: TaskStatus) =>
    state.tasks.filter(t => t.status === status).sort((a, b) => a.order - b.order);

  const findColumn = (id: string): TaskStatus | null => {
    if (COLUMNS.some(c => c.status === id)) return id as TaskStatus;
    // It's a task id, find its status
    const task = state.tasks.find(t => t.id === id);
    return task?.status || null;
  };

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = state.tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  }, [state.tasks]);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeCol = findColumn(String(active.id));
    const overCol = findColumn(String(over.id));
    if (!activeCol || !overCol || activeCol === overCol) return;
    // Move task to new column
    updateTaskStatus(String(active.id), overCol);
  }, [updateTaskStatus]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeCol = findColumn(String(active.id));
    const overCol = findColumn(String(over.id));

    if (activeCol && overCol && activeCol === overCol) {
      // Reorder within same column
      const tasks = tasksByStatus(activeCol);
      const oldIdx = tasks.findIndex(t => t.id === active.id);
      const newIdx = tasks.findIndex(t => t.id === over.id);
      if (oldIdx !== -1 && newIdx !== -1) {
        const reordered = arrayMove(tasks, oldIdx, newIdx);
        reordered.forEach((t) => updateTaskStatus(t.id, activeCol));
      }
    }
  }, [setActiveTask, tasksByStatus, updateTaskStatus]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {COLUMNS.map(col => (
          <KanbanColumn
            key={col.status}
            status={col.status}
            title={col.title}
            tasks={tasksByStatus(col.status)}
            onDelete={deleteTask}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask && (
          <div className="kanban-card kanban-card--dragging">
            <p className="kanban-card-title">{activeTask.title}</p>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
