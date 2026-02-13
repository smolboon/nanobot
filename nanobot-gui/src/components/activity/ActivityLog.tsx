import { useProjectStore, useUIStore } from '../../stores'
import { formatRelativeTime } from '@/lib/utils'
import type { ActivityEntry, ActivityAction } from '@/lib/types'
import { Activity, Plus, Edit, Trash2, CheckCircle, XCircle, User, Bot, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'

const actionIcons: Record<ActivityAction, React.ReactNode> = {
  created: <Plus size={14} />,
  updated: <Edit size={14} />,
  deleted: <Trash2 size={14} />,
  status_changed: <CheckCircle size={14} />,
  assigned: <User size={14} />,
  commented: <MessageSquare size={14} />,
  agent_responded: <Bot size={14} />,
  tool_executed: <Activity size={14} />,
  orchestration_started: <Activity size={14} />,
  orchestration_completed: <CheckCircle size={14} />,
}

const actionColors: Record<ActivityAction, string> = {
  created: 'text-green-400 bg-green-400/10',
  updated: 'text-blue-400 bg-blue-400/10',
  deleted: 'text-red-400 bg-red-400/10',
  status_changed: 'text-purple-400 bg-purple-400/10',
  assigned: 'text-yellow-400 bg-yellow-400/10',
  commented: 'text-cyan-400 bg-cyan-400/10',
  agent_responded: 'text-primary-400 bg-primary-400/10',
  tool_executed: 'text-orange-400 bg-orange-400/10',
  orchestration_started: 'text-primary-400 bg-primary-400/10',
  orchestration_completed: 'text-green-400 bg-green-400/10',
}

// Mock activity data
const mockActivities: ActivityEntry[] = [
  {
    id: '1',
    timestamp: new Date().toISOString(),
    action: 'created',
    actor: 'user',
    details: { entity: 'project', name: 'My Project' },
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    action: 'agent_responded',
    actor: 'researcher-1',
    details: { message: 'Found 5 relevant sources' },
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    action: 'task_created',
    actor: 'user',
    details: { task: 'Research AI trends' },
  },
]

export function ActivityLog() {
  const { activeProjectId } = useProjectStore()
  const { activeTab } = useUIStore()

  if (!activeProjectId) {
    return (
      <div className="h-full flex items-center justify-center text-dark-textMuted">
        <div className="text-center">
          <Activity size={48} className="mx-auto mb-4 opacity-50" />
          <p>Select a project to view activity</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-border">
        <h2 className="font-semibold">Activity Log</h2>
      </div>

      {/* Activity List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-1">
          {mockActivities.map((activity) => (
            <ActivityItem key={activity.id} activity={activity} />
          ))}
        </div>
      </div>
    </div>
  )
}

function ActivityItem({ activity }: { activity: ActivityEntry }) {
  const icon = actionIcons[activity.action] || <Activity size={14} />
  const colorClass = actionColors[activity.action] || 'text-gray-400 bg-gray-400/10'

  return (
    <div className="flex items-start gap-3 p-3 hover:bg-dark-surface rounded-lg transition-colors">
      <div className={cn("p-2 rounded-lg", colorClass)}>
        {icon}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm capitalize">
            {activity.action.replace('_', ' ')}
          </span>
          <span className="text-xs text-dark-textMuted">
            by {activity.actor}
          </span>
        </div>
        
        <p className="text-sm text-dark-textMuted">
          {JSON.stringify(activity.details)}
        </p>
        
        <span className="text-xs text-dark-textMuted">
          {formatRelativeTime(activity.timestamp)}
        </span>
      </div>
    </div>
  )
}