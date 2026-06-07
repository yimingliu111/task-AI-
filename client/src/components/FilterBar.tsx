import type { FilterType } from '../types';
import { useTaskContext } from '../context/TaskContext';

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待完成' },
  { key: 'done', label: '已完成' },
  { key: 'high', label: '高优先级' },
];

export function FilterBar() {
  const { state, setFilter } = useTaskContext();

  return (
    <div className="filter-bar">
      {FILTERS.map(f => (
        <button
          key={f.key}
          className={`btn btn-sm btn-outline${state.filter === f.key ? ' active' : ''}`}
          onClick={() => setFilter(f.key)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
