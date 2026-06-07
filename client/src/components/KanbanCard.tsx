import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../types';
import { formatDate, priorityLabel } from '../utils';

interface Props {
  task: Task;
  onDelete: (id: string) => void;
}

export function KanbanCard({ task, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const { label, className } = formatDate(task.dueDate);

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="kanban-card">
      <div className="kanban-card-header">
        <span className={`priority-badge priority-${task.priority}`}>{priorityLabel(task.priority)}</span>
        <button className="btn-icon danger" onClick={(e) => { e.stopPropagation(); onDelete(task.id); }} title="删除">🗑</button>
      </div>
      <p className="kanban-card-title">{task.title}</p>
      <div className="kanban-card-footer">
        <span className="project-tag">{task.project}</span>
        {task.dueDate && <span className={className}>{label}</span>}
      </div>
    </div>
  );
}
