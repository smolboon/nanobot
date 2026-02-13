import { useAgentStore, useUIStore } from '../../stores'
import type { Agent, AgentRole } from '@/lib/types'
import { Bot, Bot as BotIcon, Trash2, Edit2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AgentListProps {
  agents: Agent[]
}

const roleColors: Record<AgentRole, string> = {
  researcher: 'text-blue-400',
  coder: 'text-green-400',
  writer: 'text-purple-400',
  coordinator: 'text-orange-400',
  general: 'text-gray-400',
}

const roleIcons: Record<AgentRole, React.ReactNode> = {
  researcher: '🔍',
  coder: '💻',
  writer: '✍️',
  coordinator: '🎯',
  general: '🤖',
}

export function AgentList({ agents }: AgentListProps) {
  const { activeAgentId, setActiveAgent, deleteAgent } = useAgentStore()
  const { activeTab } = useUIStore()

  if (agents.length === 0) {
    return (
      <p className="text-xs text-dark-textMuted px-2 py-4 text-center">
        No agents yet. Create one in the chat.
      </p>
    )
  }

  return (
    <div className="space-y-1">
      {agents.map((agent) => (
        <button
          key={agent.id}
          onClick={() => setActiveAgent(agent.id)}
          className={cn(
            "w-full flex items-center gap-2 px-2 py-1.5 rounded transition-colors group",
            activeAgentId === agent.id
              ? "bg-dark-border"
              : "hover:bg-dark-border/50"
          )}
        >
          <span className="text-sm">{roleIcons[agent.role]}</span>
          <span className="flex-1 text-left text-sm truncate">{agent.name}</span>
          <span className={cn('text-xs', roleColors[agent.role])}>
            {agent.role}
          </span>
        </button>
      ))}
    </div>
  )
}