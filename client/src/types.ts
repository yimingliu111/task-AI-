export type Priority = 'high' | 'medium' | 'low';
export type FilterType = 'all' | 'pending' | 'done' | 'high';
export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  project: string;
  status: TaskStatus;
  order: number;
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
  /** @deprecated use status instead */
  completed: boolean;
}

export interface TaskState {
  tasks: Task[];
  filter: FilterType;
}

export interface SubTaskSuggestion {
  title: string;
  priority: Priority;
  project: string;
}

export interface TaskStats {
  total: number;
  overdue: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  byProject: { project: string; total: number; done: number }[];
  dailyDone: { date: string; count: number }[];
}

export type TaskAction =
  | { type: 'ADD_TASK'; payload: Omit<Task, 'id' | 'completed' | 'completedAt' | 'createdAt' | 'order' | 'status'> & { status?: TaskStatus; order?: number } }
  | { type: 'BATCH_ADD_TASKS'; payload: SubTaskSuggestion[] }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'SET_FILTER'; payload: FilterType }
  | { type: 'LOAD_TASKS'; payload: Task[] }
  | { type: 'UPDATE_TASK_STATUS'; payload: { id: string; status: TaskStatus } };
