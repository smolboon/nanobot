import { create } from 'zustand';
import type { ChatMessage, ChatSession, ToolCall } from './types';
import { generateId } from './utils';

interface ChatState {
  sessions: Record<string, ChatSession[]>;
  activeSessionId: string | null;
  isProcessing: boolean;
  abortController: AbortController | null;
  
  // Actions
  addSession: (projectId: string, agentId: string) => ChatSession;
  removeSession: (projectId: string, sessionId: string) => void;
  setActiveSession: (sessionId: string | null) => void;
  addMessage: (sessionId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  updateMessage: (sessionId: string, messageId: string, updates: Partial<ChatMessage>) => void;
  addToolCall: (sessionId: string, messageId: string, toolCall: Omit<ToolCall, 'id'>) => void;
  updateToolCallResult: (sessionId: string, messageId: string, toolCallId: string, result: string) => void;
  setProcessing: (processing: boolean) => void;
  setAbortController: (controller: AbortController | null) => void;
  getActiveSession: (projectId: string) => ChatSession | null;
  clearSession: (sessionId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: {},
  activeSessionId: null,
  isProcessing: false,
  abortController: null,

  addSession: (projectId, agentId) => {
    const session: ChatSession = {
      id: generateId(),
      projectId,
      agentId,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    set((state) => {
      const projectSessions = state.sessions[projectId] || [];
      return {
        sessions: {
          ...state.sessions,
          [projectId]: [...projectSessions, session],
        },
        activeSessionId: session.id,
      };
    });
    
    return session;
  },

  removeSession: (projectId, sessionId) =>
    set((state) => {
      const projectSessions = state.sessions[projectId] || [];
      const newSessions = projectSessions.filter((s) => s.id !== sessionId);
      
      return {
        sessions: {
          ...state.sessions,
          [projectId]: newSessions,
        },
        activeSessionId: state.activeSessionId === sessionId ? null : state.activeSessionId,
      };
    }),

  setActiveSession: (sessionId) => set({ activeSessionId: sessionId }),

  addMessage: (sessionId, message) =>
    set((state) => {
      const fullMessage: ChatMessage = {
        ...message,
        id: generateId(),
        timestamp: new Date().toISOString(),
      };
      
      // Find and update the session
      const newSessions = { ...state.sessions };
      for (const projectId in newSessions) {
        newSessions[projectId] = newSessions[projectId].map((session) =>
          session.id === sessionId
            ? {
                ...session,
                messages: [...session.messages, fullMessage],
                updatedAt: new Date().toISOString(),
              }
            : session
        );
      }
      
      return { sessions: newSessions };
    }),

  updateMessage: (sessionId, messageId, updates) =>
    set((state) => {
      const newSessions = { ...state.sessions };
      for (const projectId in newSessions) {
        newSessions[projectId] = newSessions[projectId].map((session) =>
          session.id === sessionId
            ? {
                ...session,
                messages: session.messages.map((msg) =>
                  msg.id === messageId ? { ...msg, ...updates } : msg
                ),
                updatedAt: new Date().toISOString(),
              }
            : session
        );
      }
      
      return { sessions: newSessions };
    }),

  addToolCall: (sessionId, messageId, toolCall) =>
    set((state) => {
      const fullToolCall: ToolCall = {
        ...toolCall,
        id: generateId(),
      };
      
      const newSessions = { ...state.sessions };
      for (const projectId in newSessions) {
        newSessions[projectId] = newSessions[projectId].map((session) =>
          session.id === sessionId
            ? {
                ...session,
                messages: session.messages.map((msg) =>
                  msg.id === messageId
                    ? { ...msg, toolCalls: [...(msg.toolCalls || []), fullToolCall] }
                    : msg
                ),
                updatedAt: new Date().toISOString(),
              }
            : session
        );
      }
      
      return { sessions: newSessions };
    }),

  updateToolCallResult: (sessionId, messageId, toolCallId, result) =>
    set((state) => {
      const newSessions = { ...state.sessions };
      for (const projectId in newSessions) {
        newSessions[projectId] = newSessions[projectId].map((session) =>
          session.id === sessionId
            ? {
                ...session,
                messages: session.messages.map((msg) =>
                  msg.id === messageId
                    ? {
                        ...msg,
                        toolCalls: msg.toolCalls?.map((tc) =>
                          tc.id === toolCallId ? { ...tc, result } : tc
                        ),
                      }
                    : msg
                ),
                updatedAt: new Date().toISOString(),
              }
            : session
        );
      }
      
      return { sessions: newSessions };
    }),

  setProcessing: (processing) => set({ isProcessing: processing }),
  
  setAbortController: (controller) => set({ abortController: controller }),

  getActiveSession: (projectId) => {
    const { sessions, activeSessionId } = get();
    const projectSessions = sessions[projectId] || [];
    return projectSessions.find((s) => s.id === activeSessionId) || null;
  },

  clearSession: (sessionId) =>
    set((state) => {
      const newSessions = { ...state.sessions };
      for (const projectId in newSessions) {
        newSessions[projectId] = newSessions[projectId].map((session) =>
          session.id === sessionId
            ? { ...session, messages: [], updatedAt: new Date().toISOString() }
            : session
        );
      }
      
      return { sessions: newSessions };
    }),
}));