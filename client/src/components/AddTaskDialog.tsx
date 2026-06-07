import { type FormEvent, useState, useRef, useEffect } from 'react';
import { useTaskContext } from '../context/TaskContext';
import type { Priority } from '../types';

const PROJECTS = ['日常', '项目A', '项目B', '会议', '个人'];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function AddTaskDialog({ open, onClose }: Props) {
  const { addTask } = useTaskContext();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [project, setProject] = useState('日常');
  const [dueDate, setDueDate] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTitle(''); setPriority('medium'); setProject('日常'); setDueDate('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title, priority, project, dueDate || null);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card dialog-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>➕ 新建任务</h2>
          <button className="btn-icon modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="settings-field">
              <label className="settings-label">任务名称</label>
              <input ref={inputRef} type="text" className="settings-input" placeholder="输入任务内容…" value={title} onChange={e => setTitle(e.target.value)} required />
            </div>
            <div className="dialog-row">
              <div className="settings-field" style={{flex:1}}>
                <label className="settings-label">优先级</label>
                <select className="settings-input" value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                  <option value="high">🔴 高</option>
                  <option value="medium">🟡 中</option>
                  <option value="low">🟢 低</option>
                </select>
              </div>
              <div className="settings-field" style={{flex:1}}>
                <label className="settings-label">项目分类</label>
                <select className="settings-input" value={project} onChange={e => setProject(e.target.value)}>
                  {PROJECTS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="settings-field">
              <label className="settings-label">截止日期</label>
              <input type="date" className="settings-input" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <div className="modal-actions" style={{width:'100%'}}>
              <button type="button" className="btn btn-outline" onClick={onClose}>取消</button>
              <button type="submit" className="btn btn-primary" style={{flex:1}}>添加任务</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
