import { useProjectStore, useUIStore } from '../../stores'
import { 
  Bot, 
  Wifi, 
  WifiOff, 
  RefreshCw,
  Play,
  Square
} from 'lucide-react'

export function Header() {
  const { projects, activeProjectId } = useProjectStore()
  const { connectionStatus, theme, setTheme } = useUIStore()
  
  const activeProject = projects.find(p => p.id === activeProjectId)

  return (
    <header className="h-12 border-b border-dark-border flex items-center justify-between px-4 bg-dark-surface">
      {/* Left: Project info */}
      <div className="flex items-center gap-3">
        {activeProject && (
          <>
            <Bot size={18} className="text-primary-500" />
            <span className="font-medium">{activeProject.name}</span>
            <span className="text-dark-textMuted text-sm">/</span>
            <span className="text-dark-textMuted text-sm">
              {activeProject.description || 'No description'}
            </span>
          </>
        )}
      </div>

      {/* Right: Status & Controls */}
      <div className="flex items-center gap-3">
        {/* Connection Status */}
        <div className="flex items-center gap-2 px-2 py-1 rounded bg-dark-bg">
          {connectionStatus === 'connected' ? (
            <Wifi size={14} className="text-green-500" />
          ) : connectionStatus === 'reconnecting' ? (
            <RefreshCw size={14} className="text-yellow-500 animate-spin" />
          ) : (
            <WifiOff size={14} className="text-red-500" />
          )}
          <span className="text-xs text-dark-textMuted capitalize">
            {connectionStatus}
          </span>
        </div>

        {/* Nanobot Control */}
        <button 
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-600 hover:bg-primary-500 transition-colors text-sm"
          title="Start nanobot gateway"
        >
          <Play size={14} />
          <span>Start</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded hover:bg-dark-border transition-colors text-sm"
        >
          {theme === 'dark' ? '🌙' : '☀️'}
        </button>
      </div>
    </header>
  )
}