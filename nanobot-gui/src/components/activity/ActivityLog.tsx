import { useState, useMemo } from 'react';
import { useProjectStore } from '../../stores';
import { formatRelativeTime } from '@/lib/utils';
import type { ActivityEntry, ActivityAction } from '@/lib/types';
import { Activity, Plus, Edit, Trash2, CheckCircle, XCircle, User, Bot, MessageSquare, Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

const ACTION_CONFIG: Record<ActivityAction, { icon: React.ReactNode; color: string; bg: string; label: string }> = {
  created: { icon: <Plus size={14} />, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Created' },
  updated: { icon: <Edit size={14} />, color: 'text-blue-400', bg: 'bg-blue-400/10', label: 'Updated' },
  deleted: { icon: <Trash2 size={14} />, color: 'text-red-400', bg: 'bg-red-400/10', label: 'Deleted' },
  status_changed: { icon: <CheckCircle size={14} />, color: 'text-purple-400', bg: 'bg-purple-400/10', label: 'Status Changed' },
  assigned: { icon: <User size={14} />, color: 'text-yellow-400', bg: 'bg-yellow-400/10', label: 'Assigned' },
  commented: { icon: <MessageSquare size={14} />, color: 'text-cyan-400', bg: 'bg-cyan-400/10', label: 'Commented' },
  agent_responded: { icon: <Bot size={14} />, color: 'text-primary-400', bg: 'bg-primary-400/10', label: 'Agent Responded' },
  tool_executed: { icon: <Activity size={14} />, color: 'text-orange-400', bg: 'bg-orange-400/10', label: 'Tool Executed' },
  orchestration_started: { icon: <Activity size={14} />, color: 'text-primary-400', bg: 'bg-primary-400/10', label: 'Orchestration Started' },
  orchestration_completed: { icon: <CheckCircle size={14} />, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Orchestration Completed' },
};

// Generate mock activities
function generateMockActivities(): ActivityEntry[] {
  const actions: ActivityAction[] = ['created', 'updated', 'status_changed', 'agent_responded', 'tool_executed'];
  const actors = ['user', 'researcher-1', 'coder-1', 'assistant'];
  const now = Date.now();
  
  return Array.from({ length: 50 }, (_, i) => ({
    id: `activity-${i}`,
    timestamp: new Date(now - i * 3600000 * Math.random() * 24).toISOString(),
    action: actions[Math.floor(Math.random() * actions.length)],
    actor: actors[Math.floor(Math.random() * actors.length)],
    details: {
      entity: ['task', 'project', 'agent'][Math.floor(Math.random() * 3)],
      name: `Item ${i}`,
    },
  }));
}

export function ActivityLog() {
  const { activeProjectId } = useProjectStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState<ActivityAction | 'all'>('all');
  
  const activities = useMemo(() => generateMockActivities(), []);
  
  const filteredActivities = useMemo(() => {
    return activities.filter(activity => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
          activity.actor.toLowerCase().includes(query) ||
          activity.action.toLowerCase().includes(query) ||
          JSON.stringify(activity.details).toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }
      
      // Action filter
      if (filterAction !== 'all' && activity.action !== filterAction) {
        return false;
      }
      
      return true;
    });
  }, [activities, searchQuery, filterAction]);

  const groupedActivities = useMemo(() => {
    const groups: Record<string, ActivityEntry[]> = {};
    
    filteredActivities.forEach(activity => {
      const date = new Date(activity.timestamp);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      let key: string;
      if (date.toDateString() === today.toDateString()) {
        key = 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        key = 'Yesterday';
      } else {
        key = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      
      if (!groups[key]) groups[key] = [];
      groups[key].push(activity);
    });
    
    return groups;
  }, [filteredActivities]);

  if (!activeProjectId) {
    return (
      <div className="h-full flex items-center justify-center text-dark-textMuted">
        <div className="text-center">
          <Activity size={48} className="mx-auto mb-4 opacity-50" />
          <p>Select a project to view activity</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-border">
        <h2 className="font-semibold mb-3">Activity Log</h2>
        
        {/* Search and Filter */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-textMuted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search activities..."
              className="w-full pl-9 pr-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm focus:outline-none focus:border-primary-500"
            />
          </div>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value as ActivityAction | 'all')}
            className="px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm focus:outline-none focus:border-primary-500"
          >
            <option value="all">All Actions</option>
            {Object.entries(ACTION_CONFIG).map(([action, config]) => (
              <option key={action} value={action}>{config.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity List */}
      <div className="flex-1 overflow-y-auto p-4">
        {Object.keys(groupedActivities).length === 0 ? (
          <div className="text-center text-dark-textMuted py-8">
            <Activity size={32} className="mx-auto mb-2 opacity-50" />
            <p>No activities found</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedActivities).map(([date, dateActivities]) => (
              <div key={date}>
                <h3 className="text-sm font-medium text-dark-textMuted mb-3">{date}</h3>
                <div className="space-y-1">
                  {dateActivities.map((activity) => (
                    <ActivityItem key={activity.id} activity={activity} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityItem({ activity }: { activity: ActivityEntry }) {
  const config = ACTION_CONFIG[activity.action] || ACTION_CONFIG.updated;
  const isAgent = activity.actor !== 'user';

  return (
    <div className="flex items-start gap-3 p-3 hover:bg-dark-surface rounded-lg transition-colors">
      <div className={cn("p-2 rounded-lg shrink-0", config.bg, config.color)}>
        {config.icon}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm">{config.label}</span>
          {isAgent && (
            <span className="text-xs px-1.5 py-0.5 bg-primary-600/20 text-primary-400 rounded">
              <Bot size={10} className="inline mr-1" />
              Agent
            </span>
          )}
        </div>
        
        <div className="text-sm text-dark-textMuted mt-0.5">
          {activity.details.entity && (
            <span className="capitalize">{activity.details.entity}: </span>
          )}
          <span>{activity.details.name || 'Unknown'}</span>
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-dark-textMuted">by {activity.actor}</span>
          <span className="text-xs text-dark-textMuted">•</span>
          <span className="text-xs text-dark-textMuted">
            {formatRelativeTime(activity.timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
}