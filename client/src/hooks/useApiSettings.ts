import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'work_todo_api_settings';

export type Provider = 'glm' | 'deepseek';

export interface ProviderConfig {
  name: string;
  endpoint: string;
  models: string[];
}

export const PROVIDERS: Record<Provider, ProviderConfig> = {
  glm: {
    name: '智谱 GLM',
    endpoint: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    models: ['glm-4-flash', 'glm-4', 'glm-4-plus'],
  },
  deepseek: {
    name: 'DeepSeek',
    endpoint: 'https://api.deepseek.com/chat/completions',
    models: ['deepseek-chat', 'deepseek-reasoner'],
  },
};

export interface ApiSettings {
  apiKey: string;
  model: string;
  provider: Provider;
}

const defaults: ApiSettings = {
  apiKey: '',
  model: 'glm-4-flash',
  provider: 'glm',
};

export function useApiSettings() {
  const [settings, setSettings] = useLocalStorage<ApiSettings>(STORAGE_KEY, defaults);

  const saveSettings = (partial: Partial<ApiSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      // Auto-switch model when provider changes
      if (partial.provider && partial.provider !== prev.provider) {
        next.model = PROVIDERS[partial.provider].models[0];
      }
      return next;
    });
  };

  // Resolve key: localStorage > env var
  const effectiveKey = settings.apiKey || import.meta.env.VITE_GLM_API_KEY || '';
  const effectiveModel = settings.model;
  const provider = settings.provider;
  const endpoint = PROVIDERS[provider].endpoint;

  return {
    settings,
    saveSettings,
    effectiveKey,
    effectiveModel,
    provider,
    endpoint,
  };
}
