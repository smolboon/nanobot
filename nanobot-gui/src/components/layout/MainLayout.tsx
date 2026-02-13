import { useUIStore, useProjectStore, useAgentStore } from '../../stores'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { ChatPanel } from '../chat/ChatPanel'
import { TaskBoard } from '../task-board/TaskBoard'
import { WorkflowBuilder } from '../workflow/WorkflowBuilder'
import { ActivityLog } from '../activity/ActivityLog'
import { MemoryPanel } from '../memory/MemoryPanel'
import { SettingsPanel } from '../settings/SettingsPanel'

export function MainLayout() {
  const { sidebarCollapsed, activeTab, theme } = useUIStore()
  const { activeProjectId } = useProjectStore()
  
  const renderContent = () => {
    if (!activeProjectId) {
      return <EmptyState />
    }
    
    switch (activeTab) {
      case 'chat':
        return <ChatPanel />
      case 'tasks':
        return <TaskBoard />
      case 'workflows':
        return <WorkflowBuilder />
      case 'activity':
        return <ActivityLog />
      case 'memory':
        return <MemoryPanel />
      case 'settings':
        return <SettingsPanel />
      default:
        return <ChatPanel />
    }
  }

  return (
    <div className={`h-screen flex ${theme === 'dark' ? 'bg-dark-bg' : 'bg-gray-50'}`}>
      <Sidebar collapsed={sidebarCollapsed} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-hidden">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="text-7xl mb-6">🐈</div>
        <h2 className="text-2xl font-bold mb-3">Welcome to nanobot</h2>
        <p className="text-dark-textMuted mb-6">
          Your AI workstation for orchestrating agents, managing tasks, and automating workflows.
        </p>
        <div className="text-sm text-dark-textMuted">
          <p>Create a project to get started:</p>
          <code className="block mt-2 p-3 bg-dark-surface rounded-lg text-left">
            Use the + New button in the sidebar
          </code>
        </div>
      </div>
    </div>
  )
}