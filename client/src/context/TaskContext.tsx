import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { Task, TaskState, TaskAction, FilterType, Priority, TaskStatus } from '../types';
import { generateId } from '../utils';
import { useLocalStorage } from '../hooks/useLocalStorage';

const STORAGE_KEY = 'work_todo_tasks';

const initialState: TaskState = {
  tasks: [],
  filter: 'all',
};

function makeTask(overrides: Partial<Task> & { title: string; priority: Priority; project: string }): Task {
  return {
    id: generateId(),
    title: overrides.title.trim(),
    priority: overrides.priority,
    project: overrides.project,
    status: overrides.status || 'todo',
    order: overrides.order ?? 0,
    dueDate: overrides.dueDate || null,
    completed: overrides.status === 'done',
    completedAt: overrides.status === 'done' ? new Date().toISOString() : null,
    createdAt: overrides.createdAt || new Date().toISOString(),
  };
}

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'LOAD_TASKS':
      return { ...state, tasks: action.payload };

    case 'ADD_TASK':
      return { ...state, tasks: [makeTask(action.payload), ...state.tasks] };

    case 'TOGGLE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => {
          if (t.id !== action.payload) return t;
          const done = !t.completed;
          return {
            ...t,
            completed: done,
            status: done ? 'done' as TaskStatus : 'todo' as TaskStatus,
            completedAt: done ? new Date().toISOString() : null,
          };
        }),
      };

    case 'UPDATE_TASK_STATUS':
      return {
        ...state,
        tasks: state.tasks.map(t => {
          if (t.id !== action.payload.id) return t;
          const done = action.payload.status === 'done';
          return {
            ...t,
            status: action.payload.status,
            completed: done,
            completedAt: done ? new Date().toISOString() : t.completedAt,
          };
        }),
      };

    case 'BATCH_ADD_TASKS': {
      const newTasks = action.payload.map(st => makeTask(st));
      return { ...state, tasks: [...newTasks, ...state.tasks] };
    }

    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) };

    case 'SET_FILTER':
      return { ...state, filter: action.payload };

    default:
      return state;
  }
}

interface TaskContextValue {
  state: TaskState;
  addTask: (title: string, priority: Priority, project: string, dueDate: string | null) => void;
  batchAddTasks: (subtasks: import('../types').SubTaskSuggestion[]) => void;
  toggleTask: (id: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  setFilter: (filter: FilterType) => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [savedTasks, setSavedTasks] = useLocalStorage<Task[]>(STORAGE_KEY, []);

  const [state, dispatch] = useReducer(taskReducer, {
    ...initialState,
    tasks: savedTasks,
  });

  const sync = (action: TaskAction) => {
    const next = taskReducer(state, action);
    setSavedTasks(next.tasks);
    dispatch(action);
  };

  const addTask = (title: string, priority: Priority, project: string, dueDate: string | null) => {
    sync({ type: 'ADD_TASK', payload: { title, priority, project, dueDate } });
  };

  const toggleTask = (id: string) => {
    sync({ type: 'TOGGLE_TASK', payload: id });
  };

  const updateTaskStatus = (id: string, status: TaskStatus) => {
    sync({ type: 'UPDATE_TASK_STATUS', payload: { id, status } });
  };

  const batchAddTasks = (subtasks: import('../types').SubTaskSuggestion[]) => {
    sync({ type: 'BATCH_ADD_TASKS', payload: subtasks });
  };

  const deleteTask = (id: string) => {
    sync({ type: 'DELETE_TASK', payload: id });
  };

  const setFilter = (filter: FilterType) => {
    dispatch({ type: 'SET_FILTER', payload: filter });
  };

  return (
    <TaskContext.Provider value={{ state, addTask, batchAddTasks, toggleTask, updateTaskStatus, deleteTask, setFilter }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used within a TaskProvider');
  return ctx;
}
