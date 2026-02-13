import { create } from 'zustand';
import type { TabType, ConnectionStatus } from './types';

interface UIState {
  // Navigation
  activeTab: TabType;
  sidebarCollapsed: boolean;
  
  // Connection
  connectionStatus: ConnectionStatus;
  wsConnected: boolean;
  lastPing: number | null;
  
  // Modals
  activeModal: string | null;
  modalData: Record<string, unknown> | null;
  
  // Panels
  chatFullscreen: boolean;
  showActivityPanel: boolean;
  activityPanelWidth: number;
  
  // UI State
  theme: 'dark' | 'light';
  fontSize: number;
  animationsEnabled: boolean;
  
  // Actions
  setActiveTab: (tab: TabType) => void;
  toggleSidebar: () => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setWsConnected: (connected: boolean) => void;
  setLastPing: (timestamp: number) => void;
  openModal: (modalId: string, data?: Record<string, unknown>) => void;
  closeModal: () => void;
  setChatFullscreen: (fullscreen: boolean) => void;
  toggleActivityPanel: () => void;
  setActivityPanelWidth: (width: number) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setFontSize: (size: number) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Initial state
  activeTab: 'chat',
  sidebarCollapsed: false,
  connectionStatus: 'disconnected',
  wsConnected: false,
  lastPing: null,
  activeModal: null,
  modalData: null,
  chatFullscreen: false,
  showActivityPanel: false,
  activityPanelWidth: 320,
  theme: 'dark',
  fontSize: 14,
  animationsEnabled: true,

  // Actions
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  
  setWsConnected: (connected) => set({ 
    wsConnected: connected, 
    connectionStatus: connected ? 'connected' : 'disconnected' 
  }),
  
  setLastPing: (timestamp) => set({ lastPing: timestamp }),
  
  openModal: (modalId, data) => set({ activeModal: modalId, modalData: data || null }),
  
  closeModal: () => set({ activeModal: null, modalData: null }),
  
  setChatFullscreen: (fullscreen) => set({ chatFullscreen: fullscreen }),
  
  toggleActivityPanel: () => set((state) => ({ showActivityPanel: !state.showActivityPanel })),
  
  setActivityPanelWidth: (width) => set({ activityPanelWidth: width }),
  
  setTheme: (theme) => set({ theme }),
  
  setFontSize: (size) => set({ fontSize: size }),
  
  setAnimationsEnabled: (enabled) => set({ animationsEnabled: enabled }),
}));