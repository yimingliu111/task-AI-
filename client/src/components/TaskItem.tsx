import type { Task } from '../types';
import { useTaskContext } from '../context/TaskContext';
import { formatDate, priorityLabel } from '../utils';

interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps) {
  const { toggleTask, deleteTask } = useTaskContext();
  const { label, className } = formatDate(task.dueDate);

  const handleDelete = () => {
    if (confirm('确定删除此任务吗？')) {
      deleteTask(task.id);
    }
  };

  return (
    <li className={`task-item${task.completed ? ' completed' : ''}`}>
      <span className="col-status">
        <button
          className={`task-checkbox${task.completed ? ' done' : ''}`}
          title="标记完成/取消完成"
          onClick={() => toggleTask(task.id)}
        >
          {task.completed ? '✓' : ''}
        </button>
      </span>
      <span className="col-priority">
        <span className={`priority-badge priority-${task.priority}`}>
          {priorityLabel(task.priority)}
        </span>
      </span>
      <span className="col-title">
        <span className="task-title">{task.title}</span>
      </span>
      <span className="col-project">
        <span className="project-tag">{task.project}</span>
      </span>
      <span className="col-due">
        <span className={className} title={task.dueDate ?? undefined}>{label}</span>
      </span>
      <span className="col-actions">
        <button className="btn-icon danger" title="删除" onClick={handleDelete}>🗑</button>
      </span>
    </li>
  );
}
