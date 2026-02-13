import { useState } from 'react'
import { GitBranch, Play, Pause, Plus, X, Settings, Zap } from 'lucide-react'

export function WorkflowBuilder() {
  const [isActive, setIsActive] = useState(false)

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitBranch size={18} className="text-primary-500" />
          <h2 className="font-semibold">Workflow Builder</h2>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`
              flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors
              ${isActive 
                ? 'bg-red-600 hover:bg-red-500' 
                : 'bg-green-600 hover:bg-green-500'
              }
            `}
          >
            {isActive ? (
              <>
                <Pause size={14} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play size={14} />
                <span>Activate</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 bg-dark-bg relative overflow-hidden">
        {/* Grid background */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle, #3f3f46 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Empty state */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center max-w-md p-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600/20 rounded-full mb-4">
              <Zap size={32} className="text-primary-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Build Your Workflow</h3>
            <p className="text-dark-textMuted mb-6">
              Create automated workflows to orchestrate multiple agents, 
              trigger on events, and handle complex tasks.
            </p>
            
            <button
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-lg transition-colors mx-auto"
            >
              <Plus size={16} />
              <span>Add First Node</span>
            </button>
          </div>
        </div>
      </div>

      {/* Node Palette */}
      <div className="h-48 border-t border-dark-border bg-dark-surface p-4">
        <h3 className="text-sm font-medium mb-3">Node Types</h3>
        <div className="grid grid-cols-4 gap-3">
          {[
            { type: 'agent', label: 'Agent', icon: '🤖' },
            { type: 'condition', label: 'Condition', icon: '🔀' },
            { type: 'delay', label: 'Delay', icon: '⏱️' },
            { type: 'merge', label: 'Merge', icon: '🔗' },
          ].map((node) => (
            <button
              key={node.type}
              className="flex flex-col items-center gap-2 p-4 bg-dark-bg hover:bg-dark-border rounded-lg transition-colors border border-dark-border hover:border-primary-500"
            >
              <span className="text-2xl">{node.icon}</span>
              <span className="text-sm">{node.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}