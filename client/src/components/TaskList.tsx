import { useTaskContext } from '../context/TaskContext';
import { FilterBar } from './FilterBar';
import { TaskItem } from './TaskItem';

export function TaskList() {
  const { state } = useTaskContext();
  const { tasks, filter } = state;

  const filtered = (() => {
    switch (filter) {
      case 'pending': return tasks.filter(t => !t.completed);
      case 'done':    return tasks.filter(t => t.completed);
      case 'high':    return tasks.filter(t => t.priority === 'high' && !t.completed);
      default:        return tasks;
    }
  })();

  return (
    <div className="card">
      <div className="card-header">
        <h2>📋 任务列表</h2>
        <FilterBar />
      </div>
      <div className="task-list-header">
        <span className="col-status" />
        <span className="col-priority">优先级</span>
        <span className="col-title">任务</span>
        <span className="col-project">项目</span>
        <span className="col-due">截止日期</span>
        <span className="col-actions">操作</span>
      </div>
      {filtered.length > 0 ? (
        <ul className="task-list">
          {filtered.map(task => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <p>暂无任务，添加一个开始吧！</p>
        </div>
      )}
    </div>
  );
}
