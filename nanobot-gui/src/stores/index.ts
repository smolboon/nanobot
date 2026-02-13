import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, Agent, Task, ChatMessage, ConnectionStatus, TabType } from '@/lib/types';

// ============ PROJECT STORE ============
interface ProjectState {
  projects: Project[];
  activeProjectId: string | null;
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  setActiveProject: (id: string | null) => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set) => ({
      projects: [],
      activeProjectId: null,
      setProjects: (projects) => set({ projects }),
      addProject: (project) => set((state) => ({ 
        projects: [...state.projects, project] 
      })),
      updateProject: (id, updates) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
        )
      })),
      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter(p => p.id !== id)
      })),
      setActiveProject: (id) => set({ activeProjectId: id }),
    }),
    { name: 'nanobot-projects' }
  )
);

// ============ AGENT STORE ============
interface AgentState {
  agents: Record<string, Agent[]>;
  activeAgentId: string | null;
  setAgentsForProject: (projectId: string, agents: Agent[]) => void;
  addAgent: (projectId: string, agent: Agent) => void;
  updateAgent: (projectId: string, id: string, updates: Partial<Agent>) => void;
  deleteAgent: (projectId: string, id: string) => void;
  setActiveAgent: (id: string | null) => void;
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      agents: {},
      activeAgentId: null,
      setAgentsForProject: (projectId, agents) => set((state) => ({
        agents: { ...state.agents, [projectId]: agents }
      })),
      addAgent: (projectId, agent) => set((state) => ({
        agents: {
          ...state.agents,
          [projectId]: [...(state.agents[projectId] || []), agent]
        }
      })),
      updateAgent: (projectId, id, updates) => set((state) => ({
        agents: {
          ...state.agents,
          [projectId]: (state.agents[projectId] || []).map(a =>
            a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a
          )
        }
      })),
      deleteAgent: (projectId, id) => set((state) => ({
        agents: {
          ...state.agents,
          [projectId]: (state.agents[projectId] || []).filter(a => a.id !== id)
        }
      })),
      setActiveAgent: (id) => set({ activeAgentId: id }),
    }),
    { name: 'nanobot-agents' }
  )
);

// ============ TASK STORE ============
interface TaskState {
  tasks: Record<string, Task[]>;
  setTasksForProject: (projectId: string, tasks: Task[]) => void;
  addTask: (projectId: string, task: Task) => void;
  updateTask: (projectId: string, id: string, updates: Partial<Task>) => void;
  deleteTask: (projectId: string, id: string) => void;
  moveTask: (projectId: string, id: string, status: Task['status']) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: {},
      setTasksForProject: (projectId, tasks) => set((state) => ({
        tasks: { ...state.tasks, [projectId]: tasks }
      })),
      addTask: (projectId, task) => set((state) => ({
        tasks: {
          ...state.tasks,
          [projectId]: [...(state.tasks[projectId] || []), task]
        }
      })),
      updateTask: (projectId, id, updates) => set((state) => ({
        tasks: {
          ...state.tasks,
          [projectId]: (state.tasks[projectId] || []).map(t =>
            t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
          )
        }
      })),
      deleteTask: (projectId, id) => set((state) => ({
        tasks: {
          ...state.tasks,
          [projectId]: (state.tasks[projectId] || []).filter(t => t.id !== id)
        }
      })),
      moveTask: (projectId, id, status) => set((state) => ({
        tasks: {
          ...state.tasks,
          [projectId]: (state.tasks[projectId] || []).map(t =>
            t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
          )
        }
      })),
    }),
    { name: 'nanobot-tasks' }
  )
);

// ============ CHAT STORE ============
interface ChatState {
  messages: Record<string, ChatMessage[]>;
  activeSessionId: string | null;
  isTyping: boolean;
  addMessage: (sessionId: string, message: ChatMessage) => void;
  setMessages: (sessionId: string, messages: ChatMessage[]) => void;
  setTyping: (typing: boolean) => void;
  setActiveSession: (id: string | null) => void;
  clearMessages: (sessionId: string) => void;
}

export const useChatStore = create<ChatState>()((set) => ({
  messages: {},
  activeSessionId: null,
  isTyping: false,
  addMessage: (sessionId, message) => set((state) => ({
    messages: {
      ...state.messages,
      [sessionId]: [...(state.messages[sessionId] || []), message]
    }
  })),
  setMessages: (sessionId, messages) => set((state) => ({
    messages: { ...state.messages, [sessionId]: messages }
  })),
  setTyping: (typing) => set({ isTyping: typing }),
  setActiveSession: (id) => set({ activeSessionId: id }),
  clearMessages: (sessionId) => set((state) => ({
    messages: { ...state.messages, [sessionId]: [] }
  })),
}));

// ============ UI STORE ============
interface UIState {
  sidebarCollapsed: boolean;
  activeTab: TabType;
  theme: 'light' | 'dark';
  connectionStatus: ConnectionStatus;
  toggleSidebar: () => void;
  setActiveTab: (tab: TabType) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      activeTab: 'chat',
      theme: 'dark',
      connectionStatus: 'disconnected',
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setTheme: (theme) => set({ theme }),
      setConnectionStatus: (status) => set({ connectionStatus: status }),
    }),
    { name: 'nanobot-ui' }
  )
);