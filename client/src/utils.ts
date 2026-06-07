import type { Priority } from './types';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function formatDate(dateStr: string | null): { label: string; className: string } {
  if (!dateStr) return { label: '—', className: 'due-date' };

  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dateOnly = new Date(d);
  dateOnly.setHours(0, 0, 0, 0);

  let label: string;
  if (dateOnly.getTime() === today.getTime()) {
    label = '今天';
  } else if (dateOnly.getTime() === tomorrow.getTime()) {
    label = '明天';
  } else {
    label = `${d.getMonth() + 1}/${d.getDate()}`;
  }

  let className = 'due-date';
  if (dateOnly < today) className += ' overdue';
  else if (dateOnly.getTime() === today.getTime()) className += ' today';

  return { label, className };
}

export function priorityLabel(p: Priority): string {
  const map: Record<Priority, string> = { high: '高', medium: '中', low: '低' };
  return map[p];
}

export function getTodayString(): string {
  const now = new Date();
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const weekday = weekdays[now.getDay()];
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${weekday}`;
}
