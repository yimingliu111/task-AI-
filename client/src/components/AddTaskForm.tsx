import { type FormEvent, useState, useRef, useEffect } from 'react';
import { useTaskContext } from '../context/TaskContext';
import type { Priority } from '../types';
import { AiDecompose } from './AiDecompose';

const PROJECTS = ['日常', '项目A', '项目B', '会议', '个人'];

export function AddTaskForm() {
  const { addTask } = useTaskContext();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [project, setProject] = useState('日常');
  const [dueDate, setDueDate] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Expose focus method for keyboard shortcut
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__focusTaskInput = () => {
      inputRef.current?.focus();
    };
    return () => {
      delete (window as unknown as Record<string, unknown>).__focusTaskInput;
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title, priority, project, dueDate || null);
    setTitle('');
    setPriority('medium');
    setProject('日常');
    setDueDate('');
    inputRef.current?.focus();
  };

  return (
    <>
    <div className="card">
      <div className="card-header">
        <h2>➕ 添加新任务</h2>
        <button
          className="btn btn-sm btn-primary"
          onClick={() => setAiOpen(true)}
          title="用 AI 将复杂任务拆解为子任务"
        >
          🤖 AI 智能拆解
        </button>
      </div>
      <div className="card-body">
        <form className="add-task-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label>任务名称</label>
            <input
              ref={inputRef}
              type="text"
              placeholder="输入任务内容…"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>优先级</label>
            <select value={priority} onChange={e => setPriority(e.target.value as Priority)}>
              <option value="high">🔴 高</option>
              <option value="medium">🟡 中</option>
              <option value="low">🟢 低</option>
            </select>
          </div>
          <div className="input-group">
            <label>项目分类</label>
            <select value={project} onChange={e => setProject(e.target.value)}>
              {PROJECTS.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>截止日期</label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-add">添加任务</button>
        </form>
      </div>
    </div>
    <AiDecompose open={aiOpen} onClose={() => setAiOpen(false)} />
    </>
  );
}
