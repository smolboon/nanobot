import { useState } from 'react'
import { useProjectStore, useUIStore } from '../../stores'
import { Brain, Save, RotateCcw, Sparkles } from 'lucide-react'

export function MemoryPanel() {
  const { activeProjectId, projects, updateProject } = useProjectStore()
  const activeProject = projects.find(p => p.id === activeProjectId)
  const [isSaving, setIsSaving] = useState(false)

  const [sharedContext, setSharedContext] = useState(activeProject?.memory.sharedContext || '')
  const [lastSummary, setLastSummary] = useState(activeProject?.memory.lastSummary || '')

  const handleSave = () => {
    if (!activeProjectId) return
    
    setIsSaving(true)
    setTimeout(() => {
      updateProject(activeProjectId, {
        memory: { sharedContext, lastSummary },
      })
      setIsSaving(false)
    }, 500)
  }

  if (!activeProjectId) {
    return (
      <div className="h-full flex items-center justify-center text-dark-textMuted">
        <div className="text-center">
          <Brain size={48} className="mx-auto mb-4 opacity-50" />
          <p>Select a project to manage memory</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain size={18} className="text-primary-500" />
          <h2 className="font-semibold">Project Memory</h2>
        </div>
        
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-3 py-1.5 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 rounded-lg text-sm transition-colors"
        >
          <Save size={14} />
          <span>{isSaving ? 'Saving...' : 'Save'}</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Shared Context */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="text-yellow-400" />
            <h3 className="font-medium">Shared Context</h3>
          </div>
          <p className="text-sm text-dark-textMuted mb-2">
            Information that all agents in this project can access
          </p>
          <textarea
            value={sharedContext}
            onChange={(e) => setSharedContext(e.target.value)}
            placeholder="Enter shared context for your agents..."
            rows={8}
            className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500 resize-none text-sm"
          />
        </div>

        {/* Last Summary */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <RotateCcw size={16} className="text-blue-400" />
            <h3 className="font-medium">Last Summary</h3>
          </div>
          <p className="text-sm text-dark-textMuted mb-2">
            Auto-generated summary of recent conversations
          </p>
          <div className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg min-h-[100px] text-sm text-dark-textMuted">
            {lastSummary || 'No summary generated yet. Chat with agents to create memory summaries.'}
          </div>
        </div>
      </div>
    </div>
  )
}