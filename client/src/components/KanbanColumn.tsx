import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task, TaskStatus } from '../types';
import { KanbanCard } from './KanbanCard';

interface Props {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  onDelete: (id: string) => void;
}

export function KanbanColumn({ status, title, tasks, onDelete }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div ref={setNodeRef} className={`kanban-column${isOver ? ' drag-over' : ''}`}>
      <div className="kanban-column-header">
        <h3>{title}</h3>
        <span className="kanban-count">{tasks.length}</span>
      </div>
      <div className="kanban-column-body">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <KanbanCard key={task.id} task={task} onDelete={onDelete} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="kanban-empty">拖放任务到此处</div>
        )}
      </div>
    </div>
  );
}
