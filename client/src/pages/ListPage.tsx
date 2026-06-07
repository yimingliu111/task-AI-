import { TaskList } from '../components/TaskList';

export function ListPage() {
  return (
    <div className="page">
      <div className="page-header">
        <h2>📝 任务列表</h2>
        <p className="page-desc">传统列表视图，支持筛选和 AI 智能拆解</p>
      </div>
      <TaskList />
    </div>
  );
}
