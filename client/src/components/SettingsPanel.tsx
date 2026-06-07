import { useState, useEffect, useRef } from 'react';
import { useApiSettings, PROVIDERS, type Provider } from '../hooks/useApiSettings';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

const PROVIDER_HELP: Record<Provider, { label: string; url: string; getKeyUrl: string }> = {
  glm: {
    label: '智谱 GLM',
    url: 'https://open.bigmodel.cn/',
    getKeyUrl: 'https://open.bigmodel.cn/',
  },
  deepseek: {
    label: 'DeepSeek',
    url: 'https://platform.deepseek.com/',
    getKeyUrl: 'https://platform.deepseek.com/api_keys',
  },
};

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { settings, saveSettings, effectiveKey, effectiveModel, provider } = useApiSettings();
  const [providerInput, setProviderInput] = useState<Provider>(settings.provider);
  const [keyInput, setKeyInput] = useState(settings.apiKey);
  const [modelInput, setModelInput] = useState(settings.model);
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentModels = PROVIDERS[providerInput].models;

  useEffect(() => {
    if (open) {
      setProviderInput(settings.provider);
      setKeyInput(settings.apiKey);
      setModelInput(settings.model);
      setSaved(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, settings.apiKey, settings.model, settings.provider]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const handleSave = () => {
    saveSettings({
      provider: providerInput,
      apiKey: keyInput.trim(),
      model: modelInput.trim() || currentModels[0],
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleProviderChange = (p: Provider) => {
    setProviderInput(p);
    setModelInput(PROVIDERS[p].models[0]);
  };

  if (!open) return null;

  const hasEnvKey = !!import.meta.env.VITE_GLM_API_KEY;
  const isConfigured = !!effectiveKey;
  const help = PROVIDER_HELP[providerInput];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card settings-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⚙️ API 设置</h2>
          <button className="btn-icon modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {hasEnvKey && (
            <div className="settings-notice">
              ✅ 已检测到 .env 文件中的 API Key，将作为备选使用。此处的设置优先级更高。
            </div>
          )}

          <div className="settings-field">
            <label className="settings-label">API 提供商</label>
            <div className="provider-tabs">
              {(Object.keys(PROVIDERS) as Provider[]).map(p => (
                <button
                  key={p}
                  type="button"
                  className={`btn btn-sm ${providerInput === p ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => handleProviderChange(p)}
                >
                  {PROVIDERS[p].name}
                </button>
              ))}
            </div>
          </div>

          <div className="settings-field">
            <label className="settings-label" htmlFor="api-key">
              {help.label} API Key
            </label>
            <div className="settings-input-row">
              <input
                ref={inputRef}
                id="api-key"
                type="password"
                className="settings-input"
                placeholder="输入你的 API Key…"
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  const el = document.getElementById('api-key') as HTMLInputElement;
                  el.type = el.type === 'password' ? 'text' : 'password';
                }}
                title="显示/隐藏"
              >
                👁
              </button>
            </div>
            <span className="settings-hint">
              从{' '}
              <a href={help.getKeyUrl} target="_blank" rel="noopener">{help.url}</a>
              {' '}获取
            </span>
          </div>

          <div className="settings-field">
            <label className="settings-label" htmlFor="model-select">
              模型
            </label>
            <select
              id="model-select"
              className="settings-input"
              value={modelInput}
              onChange={e => setModelInput(e.target.value)}
            >
              {currentModels.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="settings-status">
            当前：{isConfigured ? '🟢 已配置' : '🔴 未配置'}
            {isConfigured && (
              <span className="settings-status-model">
                {' · '}{PROVIDERS[provider].name} · {effectiveModel}
              </span>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <p className="modal-hint">
            设置保存在浏览器本地存储中，仅本地使用
          </p>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={onClose}>取消</button>
            <button className="btn btn-primary" onClick={handleSave}>
              {saved ? '✅ 已保存' : '保存设置'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
