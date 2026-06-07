import type { SubTaskSuggestion } from '../types';

const SYSTEM_PROMPT = `你是一个专业的任务管理助手。请将用户描述的任务拆解为3-7个具体可执行的子任务。
对每个子任务判断其优先级和项目分类。

规则：
- priority 必须是 "high"（紧急重要）、"medium"（一般）、"low"（不紧急）之一
- project 必须是 "日常"、"项目A"、"项目B"、"会议"、"个人" 之一
- title 要简洁具体，10字以内

严格按照以下JSON数组格式返回，不要包含markdown代码块标记或其他内容：
[{"title":"子任务名称","priority":"medium","project":"日常"},{"title":"另一个子任务","priority":"high","project":"项目A"}]`;

export interface ApiError {
  message: string;
  code?: string;
  providerName?: string;
  providerKeyUrl?: string;
}

export interface DecomposeOptions {
  apiKey: string;
  model: string;
  endpoint: string;
  providerName: string;
  providerKeyUrl: string;
}

export async function decomposeTask(description: string, options: DecomposeOptions): Promise<SubTaskSuggestion[]> {
  const { apiKey, model, endpoint, providerName, providerKeyUrl } = options;

  if (!apiKey) {
    throw {
      message: `请先点击右上角 ⚙️ 设置 ${providerName} API Key`,
      code: 'MISSING_API_KEY',
      providerName,
      providerKeyUrl,
    } as ApiError;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: description },
      ],
      temperature: 0.7,
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let errorMsg: string;
    try {
      const errJson = JSON.parse(errorBody);
      errorMsg = errJson.error?.message || `${providerName} API 请求失败 (${response.status})`;
    } catch {
      errorMsg = `${providerName} API 请求失败 (${response.status})`;
    }

    // Give friendly hints for common errors
    let hint = '';
    if (response.status === 401 || response.status === 403) {
      hint = `\n→ 请检查 ${providerName} API Key 是否正确或已过期\n→ 获取新 Key：${providerKeyUrl}`;
    } else if (response.status === 429) {
      hint = '\n→ 请求频率过高或余额不足，请稍后再试';
    }

    throw { message: errorMsg + hint, code: 'API_ERROR' } as ApiError;
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content?.trim() || '';

  // Try to extract JSON array from the response
  // The model might wrap it in markdown code blocks despite instructions
  let jsonStr = content;

  // Strip markdown code block if present
  const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1].trim();
  }

  // Find JSON array in the text
  const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    jsonStr = arrayMatch[0];
  }

  let parsed: unknown[];
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    throw {
      message: 'AI 返回格式解析失败，请重试。返回内容：' + content.slice(0, 200),
      code: 'PARSE_ERROR',
    } as ApiError;
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw {
      message: 'AI 未返回有效的子任务列表，请尝试更具体的任务描述',
      code: 'EMPTY_RESULT',
    } as ApiError;
  }

  // Validate and normalize each item
  const validPriorities = new Set(['high', 'medium', 'low']);
  const validProjects = new Set(['日常', '项目A', '项目B', '会议', '个人']);

  return parsed.map((item, index) => {
    const obj = item as Record<string, unknown>;
    return {
      title: String(obj.title || `子任务${index + 1}`).slice(0, 50),
      priority: validPriorities.has(String(obj.priority))
        ? (String(obj.priority) as SubTaskSuggestion['priority'])
        : 'medium',
      project: validProjects.has(String(obj.project))
        ? String(obj.project)
        : '日常',
    };
  });
}
