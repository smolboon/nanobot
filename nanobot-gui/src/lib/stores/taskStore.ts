import { create } from 'zustand';
import type { Task, TaskStatus, TaskPriority, Subtask, ActivityEntry } from './types';
import { generateId } from './utils';

interface TaskState {
  tasks: Record<string, Task[]>;
  selectedTaskId: string | null;
  filterStatus: TaskStatus | 'all';
  filterPriority: TaskPriority | 'all';
  searchQuery: string;
  
  // Actions
  addTask: (projectId: string, task: Task) => void;
  updateTask: (projectId: string, taskId: string, updates: Partial<Task>) => void;
  removeTask: (projectId: string, taskId: string) => void;
  setSelectedTask: (taskId: string | null) => void;
  setFilterStatus: (status: TaskStatus | 'all') => void;
  setFilterPriority: (priority: TaskPriority | 'all') => void;
  setSearchQuery: (query: string) => void;
  addSubtask: (projectId: string, taskId: string, title: string) => void;
  toggleSubtask: (projectId: string, taskId: string, subtaskId: string) => void;
  addActivity: (projectId: string, taskId: string, entry: Omit<ActivityEntry, 'id' | 'timestamp'>) => void;
  getFilteredTasks: (projectId: string) => Task[];
  getTask: (projectId: string, taskId: string) => Task | undefined;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: {},
  selectedTaskId: null,
  filterStatus: 'all',
  filterPriority: 'all',
  searchQuery: '',

  addTask: (projectId, task) =>
    set((state) => {
      const projectTasks = state.tasks[projectId] || [];
      return {
        tasks: {
          ...state.tasks,
          [projectId]: [...projectTasks, task],
        },
      };
    }),

  updateTask: (projectId, taskId, updates) =>
    set((state) => {
      const projectTasks = state.tasks[projectId] || [];
      return {
        tasks: {
          ...state.tasks,
          [projectId]: projectTasks.map((task) =>
            task.id === taskId ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task
          ),
        },
      };
    }),

  removeTask: (projectId, taskId) =>
    set((state) => {
      const projectTasks = state.tasks[projectId] || [];
      return {
        tasks: {
          ...state.tasks,
          [projectId]: projectTasks.filter((task) => task.id !== taskId),
        },
      };
    }),

  setSelectedTask: (taskId) => set({ selectedTaskId: taskId }),
  
  setFilterStatus: (status) => set({ filterStatus: status }),
  
  setFilterPriority: (priority) => set({ filterPriority: priority }),
  
  setSearchQuery: (query) => set({ searchQuery: query }),

  addSubtask: (projectId, taskId, title) => {
    const subtask: Subtask = {
      id: generateId(),
      title,
      completed: false,
    };
    
    set((state) => {
      const projectTasks = state.tasks[projectId] || [];
      return {
        tasks: {
          ...state.tasks,
          [projectId]: projectTasks.map((task) =>
            task.id === taskId
              ? { ...task, subtasks: [...task.subtasks, subtask], updatedAt: new Date().toISOString() }
              : task
          ),
        },
      };
    });
  },

  toggleSubtask: (projectId, taskId, subtaskId) =>
    set((state) => {
      const projectTasks = state.tasks[projectId] || [];
      return {
        tasks: {
          ...state.tasks,
          [projectId]: projectTasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  subtasks: task.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, completed: !st.completed } : st
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : task
          ),
        },
      };
    }),

  addActivity: (projectId, taskId, entry) => {
    const activityEntry: ActivityEntry = {
      ...entry,
      id: generateId(),
      timestamp: new Date().toISOString(),
    };
    
    set((state) => {
      const projectTasks = state.tasks[projectId] || [];
      return {
        tasks: {
          ...state.tasks,
          [projectId]: projectTasks.map((task) =>
            task.id === taskId
              ? { ...task, activityLog: [...task.activityLog, activityEntry], updatedAt: new Date().toISOString() }
              : task
          ),
        },
      };
    });
  },

  getFilteredTasks: (projectId) => {
    const { tasks, filterStatus, filterPriority, searchQuery } = get();
    const projectTasks = tasks[projectId] || [];
    
    return projectTasks.filter((task) => {
      const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
      const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
      const matchesSearch = !searchQuery || 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesStatus && matchesPriority && matchesSearch;
    });
  },

  getTask: (projectId, taskId) => {
    const { tasks } = get();
    const projectTasks = tasks[projectId] || [];
    return projectTasks.find((t) => t.id === taskId);
  },
}));