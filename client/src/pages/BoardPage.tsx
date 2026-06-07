import { KanbanBoard } from '../components/KanbanBoard';

export function BoardPage() {
  return (
    <div className="page">
      <div className="page-header">
        <h2>📋 看板视图</h2>
        <p className="page-desc">拖拽任务卡片切换状态，调整优先级</p>
      </div>
      <KanbanBoard />
    </div>
  );
}
