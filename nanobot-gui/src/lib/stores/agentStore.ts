import { create } from 'zustand';
import type { Agent, AgentRole } from './types';
import { AGENT_TEMPLATES } from './models';

interface AgentState {
  agents: Record<string, Agent[]>;
  activeAgentId: string | null;
  selectedAgentId: string | null;
  
  // Actions
  addAgent: (projectId: string, agent: Agent) => void;
  updateAgent: (projectId: string, agentId: string, updates: Partial<Agent>) => void;
  removeAgent: (projectId: string, agentId: string) => void;
  setActiveAgent: (agentId: string | null) => void;
  setSelectedAgent: (agentId: string | null) => void;
  getActiveAgent: (projectId: string) => Agent | null;
  getAgent: (projectId: string, agentId: string) => Agent | undefined;
  getProjectAgents: (projectId: string) => Agent[];
  createAgentFromTemplate: (projectId: string, role: AgentRole, overrides?: Partial<Agent>) => Agent;
}

export const useAgentStore = create<AgentState>((set, get) => ({
  agents: {},
  activeAgentId: null,
  selectedAgentId: null,

  addAgent: (projectId, agent) =>
    set((state) => {
      const projectAgents = state.agents[projectId] || [];
      return {
        agents: {
          ...state.agents,
          [projectId]: [...projectAgents, agent],
        },
      };
    }),

  updateAgent: (projectId, agentId, updates) =>
    set((state) => {
      const projectAgents = state.agents[projectId] || [];
      return {
        agents: {
          ...state.agents,
          [projectId]: projectAgents.map((agent) =>
            agent.id === agentId ? { ...agent, ...updates, updatedAt: new Date().toISOString() } : agent
          ),
        },
      };
    }),

  removeAgent: (projectId, agentId) =>
    set((state) => {
      const projectAgents = state.agents[projectId] || [];
      return {
        agents: {
          ...state.agents,
          [projectId]: projectAgents.filter((agent) => agent.id !== agentId),
        },
      };
    }),

  setActiveAgent: (agentId) => set({ activeAgentId: agentId }),
  
  setSelectedAgent: (agentId) => set({ selectedAgentId: agentId }),

  getActiveAgent: (projectId) => {
    const { activeAgentId, agents } = get();
    if (!activeAgentId) return null;
    const projectAgents = agents[projectId] || [];
    return projectAgents.find((a) => a.id === activeAgentId) || null;
  },

  getAgent: (projectId, agentId) => {
    const { agents } = get();
    const projectAgents = agents[projectId] || [];
    return projectAgents.find((a) => a.id === agentId);
  },

  getProjectAgents: (projectId) => {
    const { agents } = get();
    return agents[projectId] || [];
  },

  createAgentFromTemplate: (projectId, role, overrides = {}) => {
    const template = AGENT_TEMPLATES[role];
    const id = `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      id,
      projectId,
      name: template.name,
      role: template.role,
      model: template.model,
      systemPrompt: template.systemPrompt,
      tools: template.capabilities.map((cap) => ({
        name: cap.toLowerCase().replace(/\s+/g, '_'),
        enabled: true,
      })),
      capabilities: template.capabilities,
      temperature: template.temperature,
      maxTokens: template.maxTokens,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...overrides,
    };
  },
}));