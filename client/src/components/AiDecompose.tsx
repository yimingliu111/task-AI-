import { useState, useRef, useEffect } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { decomposeTask, type ApiError } from '../services/glmApi';
import type { SubTaskSuggestion } from '../types';
import { priorityLabel } from '../utils';
import { useApiSettings, PROVIDERS } from '../hooks/useApiSettings';

interface AiDecomposeProps {
  open: boolean;
  onClose: () => void;
}

export function AiDecompose({ open, onClose }: AiDecomposeProps) {
  const { batchAddTasks } = useTaskContext();
  const { effectiveKey, effectiveModel, endpoint, provider } = useApiSettings();
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SubTaskSuggestion[] | null>(null);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Focus input when modal opens
  useEffect(() => {
    if (open) {
      setDescription('');
      setResults(null);
      setChecked(new Set());
      setError(null);
      // Small delay for the modal to render
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const handleDecompose = async () => {
    if (!description.trim()) return;
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const suggestions = await decomposeTask(description.trim(), {
        apiKey: effectiveKey,
        model: effectiveModel,
        endpoint,
        providerName: PROVIDERS[provider].name,
        providerKeyUrl: provider === 'deepseek'
          ? 'https://platform.deepseek.com/api_keys'
          : 'https://open.bigmodel.cn/',
      });
      setResults(suggestions);
      // Pre-check all items
      setChecked(new Set(suggestions.map((_, i) => i)));
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || '网络请求失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  };

  const toggleCheck = (index: number) => {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const handleBatchAdd = () => {
    if (!results) return;
    const selected = results.filter((_, i) => checked.has(i));
    if (selected.length === 0) return;
    batchAddTasks(selected);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Ctrl+Enter to submit
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!results) {
        handleDecompose();
      } else {
        handleBatchAdd();
      }
    }
  };

  if (!open) return null;

  const allChecked = results ? checked.size === results.length : false;
  const checkedCount = checked.size;

  const priorityClass = (p: string) => `priority-badge priority-${p}`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="modal-header">
          <h2>🤖 AI 智能拆解任务</h2>
          <button className="btn-icon modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="ai-input-section">
            <label className="ai-label">输入你的任务描述：</label>
            <textarea
              ref={inputRef}
              className="ai-textarea"
              placeholder="例如：准备季度汇报PPT、组织团队团建活动、完成项目上线部署…"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              disabled={loading}
            />
            {!results && (
              <button
                className="btn btn-primary ai-submit-btn"
                onClick={handleDecompose}
                disabled={loading || !description.trim()}
              >
                {loading ? (
                  <>
                    <span className="spinner" />
                    拆解中…
                  </>
                ) : (
                  '开始拆解 →'
                )}
              </button>
            )}
          </div>

          {error && (
            <div className="ai-error">
              <span className="ai-error-icon">⚠️</span>
              <span className="ai-error-text">
                {error.split('\n').map((line, i) => (
                  <span key={i}>{line}<br /></span>
                ))}
              </span>
            </div>
          )}

          {results && (
            <div className="ai-results">
              <div className="ai-results-header">
                <h3>📋 拆解结果（{results.length} 个子任务）</h3>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => setChecked(new Set(allChecked ? [] : results.map((_, i) => i)))}
                >
                  {allChecked ? '取消全选' : '全选'}
                </button>
              </div>
              <ul className="ai-result-list">
                {results.map((item, i) => (
                  <li key={i} className={`ai-result-item ${checked.has(i) ? 'checked' : ''}`}>
                    <label className="ai-checkbox-label">
                      <input
                        type="checkbox"
                        className="ai-checkbox"
                        checked={checked.has(i)}
                        onChange={() => toggleCheck(i)}
                      />
                      <span className="ai-checkmark" />
                    </label>
                    <span className="ai-result-title">{item.title}</span>
                    <span className={priorityClass(item.priority)}>
                      {priorityLabel(item.priority)}
                    </span>
                    <span className="project-tag">{item.project}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {results && (
          <div className="modal-footer">
            <p className="modal-hint">提示：勾选需要添加的子任务，点击批量添加</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={onClose}>取消</button>
              <button
                className="btn btn-primary"
                onClick={handleBatchAdd}
                disabled={checkedCount === 0}
              >
                批量添加已选任务 ({checkedCount})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Also export for type usage
export type { SubTaskSuggestion };
