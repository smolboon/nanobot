import { useState } from 'react'
import { useTaskStore, useProjectStore, useUIStore } from '../../stores'
import { generateId, formatRelativeTime } from '@/lib/utils'
import type { Task, TaskStatus, TaskPriority } from '@/lib/types'
import { Plus, CheckCircle2, Circle, Clock, AlertTriangle, X, GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

const statusColumns: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: 'text-gray-400' },
  { id: 'in_progress', label: 'In Progress', color: 'text-blue-400' },
  { id: 'done', label: 'Done', color: 'text-green-400' },
  { id: 'blocked', label: 'Blocked', color: 'text-red-400' },
]

const priorityOptions: { id: TaskPriority; label: string; color: string }[] = [
  { id: 'low', label: 'Low', color: 'text-gray-400' },
  { id: 'medium', label: 'Medium', color: 'text-yellow-400' },
  { id: 'high', label: 'High', color: 'text-orange-400' },
  { id: 'urgent', label: 'Urgent', color: 'text-red-400' },
]

export function TaskBoard() {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const { activeProjectId } = useProjectStore()
  const { tasks, addTask, moveTask, deleteTask, updateTask } = useTaskStore()
  const { activeTab, setActiveTab } = useUIStore()

  const projectTasks = activeProjectId ? tasks[activeProjectId] || [] : []

  if (!activeProjectId) {
    return (
      <div className="h-full flex items-center justify-center text-dark-textMuted">
        <div className="text-center">
          <CheckCircle2 size={48} className="mx-auto mb-4 opacity-50" />
          <p>Select a project to manage tasks</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-border flex items-center justify-between">
        <h2 className="font-semibold">Task Board</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-primary-600 hover:bg-primary-500 rounded-lg text-sm transition-colors"
        >
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>

      {/* Columns */}
      <div className="flex-1 overflow-x-auto p-4">
        <div className="flex gap-4 h-full min-w-max">
          {statusColumns.map((column) => {
            const columnTasks = projectTasks.filter(t => t.status === column.id)
            
            return (
              <div key={column.id} className="w-72 flex flex-col bg-dark-bg rounded-lg">
                <div className="p-3 border-b border-dark-border">
                  <div className="flex items-center justify-between">
                    <span className={cn("font-medium", column.color)}>
                      {column.label}
                    </span>
                    <span className="text-xs text-dark-textMuted bg-dark-surface px-2 py-0.5 rounded">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onMove={(status) => moveTask(activeProjectId!, task.id, status)}
                      onDelete={() => deleteTask(activeProjectId!, task.id)}
                    />
                  ))}
                  
                  {columnTasks.length === 0 && (
                    <p className="text-xs text-dark-textMuted text-center py-4">
                      No tasks
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {showCreateModal && (
        <CreateTaskModal 
          projectId={activeProjectId}
          onClose={() => setShowCreateModal(false)}
          onCreate={(task) => {
            addTask(activeProjectId, task)
            setShowCreateModal(false)
          }}
        />
      )}
    </div>
  )
}

interface TaskCardProps {
  task: Task
  onMove: (status: TaskStatus) => void
  onDelete: () => void
}

function TaskCard({ task, onMove, onDelete }: TaskCardProps) {
  const priority = priorityOptions.find(p => p.id === task.priority)
  
  return (
    <div className="bg-dark-surface border border-dark-border rounded-lg p-3 hover:border-primary-500/50 transition-colors group">
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm">{task.title}</h4>
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 text-dark-textMuted hover:text-red-400 transition-opacity"
        >
          <X size={14} />
        </button>
      </div>
      
      {task.description && (
        <p className="text-xs text-dark-textMuted mb-2 line-clamp-2">
          {task.description}
        </p>
      )}
      
      <div className="flex items-center justify-between">
        <span className={cn("text-xs", priority?.color)}>
          {priority?.label}
        </span>
        <span className="text-xs text-dark-textMuted">
          {formatRelativeTime(task.updatedAt)}
        </span>
      </div>
      
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {task.tags.map((tag) => (
            <span key={tag} className="text-xs px-1.5 py-0.5 bg-dark-bg rounded">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

interface CreateTaskModalProps {
  projectId: string
  onClose: () => void
  onCreate: (task: Task) => void
}

function CreateTaskModal({ projectId, onClose, onCreate }: CreateTaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [tags, setTags] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    const newTask: Task = {
      id: generateId(),
      projectId,
      title: title.trim(),
      description: description.trim(),
      status: 'todo',
      priority,
      assigneeId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dueDate: null,
      subtasks: [],
      activityLog: [
        {
          id: generateId(),
          timestamp: new Date().toISOString(),
          action: 'created',
          actor: 'user',
          details: {},
        },
      ],
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
    }

    onCreate(newTask)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      <div className="relative bg-dark-surface border border-dark-border rounded-lg w-full max-w-md p-6 animate-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-dark-textMuted hover:text-dark-text"
        >
          <X size={18} />
        </button>

        <h2 className="text-lg font-semibold mb-4">New Task</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Task details"
              rows={3}
              className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500"
              >
                {priorityOptions.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Tags (comma-separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="tag1, tag2"
                className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg border border-dark-border hover:bg-dark-border transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}