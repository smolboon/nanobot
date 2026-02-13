import { useState } from 'react';
import { useProjectStore, useAgentStore, useUIStore } from '../../stores';
import { ProjectList } from '../projects/ProjectList';
import { AgentList } from '../agents/AgentList';
import { CreateProjectModal } from '../projects/CreateProjectModal';
import { CreateAgentModal } from '../agents/CreateAgentModal'; 
import { 
  MessageSquare, 
  CheckSquare, 
  GitBranch, 
  Activity, 
  Brain, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Bot
} from 'lucide-react';
import type { TabType } from '@/lib/types';

interface SidebarProps {
  collapsed: boolean
}

const tabs: { id: TabType; icon: React.ReactNode; label: string }[] = [
  { id: 'chat', icon: <MessageSquare size={18} />, label: 'Chat' },
  { id: 'tasks', icon: <CheckSquare size={18} />, label: 'Tasks' },
  { id: 'workflows', icon: <GitBranch size={18} />, label: 'Workflows' },
  { id: 'activity', icon: <Activity size={18} />, label: 'Activity' },
  { id: 'memory', icon: <Brain size={18} />, label: 'Memory' },
];

export function Sidebar({ collapsed }: SidebarProps) {
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showCreateAgent, setShowCreateAgent] = useState(false);
  const { activeProjectId } = useProjectStore();
  const { agents } = useAgentStore();
  const { activeTab, setActiveTab, toggleSidebar } = useUIStore();
  
  const projectAgents = activeProjectId ? agents[activeProjectId] || [] : [];

  return (
    <aside 
      className={`
        ${collapsed ? 'w-16' : 'w-64'} 
        bg-dark-surface border-r border-dark-border
        flex flex-col transition-all duration-200
        relative
      `}
    >
      {/* Logo & Toggle */}
      <div className="h-14 flex items-center justify-between px-3 border-b border-dark-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="text-xl">🐈</span>
            <span className="font-bold text-lg">nanobot</span>
          </div>
        )}
        <button 
          onClick={toggleSidebar}
          className="p-1.5 rounded hover:bg-dark-border transition-colors"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Projects Section */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          {!collapsed && (
            <div className="flex items-center justify-between px-2 py-1 mb-2">
              <span className="text-xs font-semibold text-dark-textMuted uppercase tracking-wider">Projects</span>
              <button 
                onClick={() => setShowCreateProject(true)}
                className="p-1 rounded hover:bg-dark-border text-primary-400"
                title="New Project"
              >
                <Plus size={14} />
              </button>
            </div>
          )}
          
          {collapsed && (
            <button 
              onClick={() => setShowCreateProject(true)}
              className="w-full p-2 rounded hover:bg-dark-border flex justify-center"
              title="New Project"
            >
              <Plus size={18} />
            </button>
          )}
          
          <ProjectList collapsed={collapsed} />
        </div>

        {/* Agents Section */}
        {activeProjectId && !collapsed && (
          <div className="p-2 border-t border-dark-border">
            <div className="flex items-center justify-between px-2 py-1 mb-2">
              <span className="text-xs font-semibold text-dark-textMuted uppercase tracking-wider">Agents</span>
              <button 
                onClick={() => setShowCreateAgent(true)}
                className="p-1 rounded hover:bg-dark-border text-primary-400"
                title="New Agent"
              >
                <Plus size={14} />
              </button>
            </div>
            <AgentList agents={projectAgents} />
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="border-t border-dark-border p-1">
        <div className={`grid ${collapsed ? 'grid-cols-1' : 'grid-cols-5'} gap-1`}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                p-2 rounded flex flex-col items-center gap-1 transition-colors
                ${activeTab === tab.id 
                  ? 'bg-primary-600 text-white' 
                  : 'hover:bg-dark-border text-dark-textMuted'
                }
              `}
              title={tab.label}
            >
              {tab.icon}
              {!collapsed && <span className="text-[10px]">{tab.label}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Settings */}
      <button 
        onClick={() => setActiveTab('settings')}
        className={`
          p-3 border-t border-dark-border hover:bg-dark-border transition-colors
          flex items-center gap-2
          ${collapsed ? 'justify-center' : ''}
        `}
      >
        <Settings size={18} className="text-dark-textMuted" />
        {!collapsed && <span className="text-sm">Settings</span>}
      </button>

      {/* Modals */}
      {showCreateProject && (
        <CreateProjectModal onClose={() => setShowCreateProject(false)} />
      )}
      {showCreateAgent && (
        <CreateAgentModal onClose={() => setShowCreateAgent(false)} />
      )}
    </aside>
  );
}