import { create } from 'zustand';
import type { Project, ProjectSettings } from './types';
import { generateId } from './utils';
import { DEFAULT_PROJECT_CONFIG } from './models';

interface ProjectState {
  projects: Project[];
  activeProjectId: string | null;
  
  // Actions
  addProject: (project: Project) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  removeProject: (projectId: string) => void;
  setActiveProject: (projectId: string) => void;
  getActiveProject: () => Project | undefined;
  getProject: (projectId: string) => Project | undefined;
  createProject: (name: string, description?: string) => Project;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  activeProjectId: null,

  addProject: (project) =>
    set((state) => ({
      projects: [...state.projects, project],
    })),

  updateProject: (projectId, updates) =>
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? { ...project, ...updates, updatedAt: new Date().toISOString() }
          : project
      ),
    })),

  removeProject: (projectId) =>
    set((state) => ({
      projects: state.projects.filter((project) => project.id !== projectId),
      activeProjectId: state.activeProjectId === projectId ? null : state.activeProjectId,
    })),

  setActiveProject: (projectId) => set({ activeProjectId: projectId }),

  getActiveProject: () => {
    const { projects, activeProjectId } = get();
    if (!activeProjectId) return undefined;
    return projects.find((p) => p.id === activeProjectId);
  },

  getProject: (projectId) => {
    const { projects } = get();
    return projects.find((p) => p.id === projectId);
  },

  createProject: (name, description = '') => {
    const id = generateId();
    const now = new Date().toISOString();
    
    return {
      id,
      name,
      description,
      createdAt: now,
      updatedAt: now,
      settings: { ...DEFAULT_PROJECT_CONFIG },
    };
  },
}));