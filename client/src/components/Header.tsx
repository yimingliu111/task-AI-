import { useState } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { useTheme } from '../context/ThemeContext';
import { useApiSettings } from '../hooks/useApiSettings';
import { getTodayString } from '../utils';
import { SettingsPanel } from './SettingsPanel';
import { AddTaskDialog } from './AddTaskDialog';

export function Header() {
  const { state } = useTaskContext();
  const { theme, toggleTheme } = useTheme();
  const { effectiveKey } = useApiSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const pending = state.tasks.filter(t => t.status !== 'done').length;
  const done = state.tasks.filter(t => t.status === 'done').length;

  return (
    <>
    <header className="header">
      <div className="header-left">
        <div className="logo">✓</div>
        <h1>TaskFlow</h1>
      </div>
      <div className="header-right">
        <button className="btn btn-primary btn-sm" onClick={() => setAddOpen(true)}>
          + 新建任务
        </button>
        <div className="stats">
          <div className="stat-item">
            <span className="stat-dot pending" />
            <span className="stat-num">{pending}</span>
            <span className="stat-label">待完成</span>
          </div>
          <div className="stat-item">
            <span className="stat-dot done" />
            <span className="stat-num">{done}</span>
            <span className="stat-label">已完成</span>
          </div>
        </div>
        <span className="date-display">{getTodayString()}</span>
        <button className="btn-icon" onClick={toggleTheme} title={theme === 'light' ? '切换暗色模式' : '切换亮色模式'}>
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <button
          className="btn btn-sm btn-outline"
          onClick={() => setSettingsOpen(true)}
          title={effectiveKey ? 'API 已配置' : '配置 API Key'}
          style={{
            borderColor: effectiveKey ? 'var(--success)' : 'var(--warning)',
            color: effectiveKey ? 'var(--success)' : 'var(--warning)',
          }}
        >
          {effectiveKey ? '🟢 API' : '⚙️ API'}
        </button>
      </div>
    </header>
    <AddTaskDialog open={addOpen} onClose={() => setAddOpen(false)} />
    <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
