import { useState, useCallback } from 'react';
import { useTaskStore, useProjectStore, useUIStore } from '../../stores';
import { generateId, formatRelativeTime } from '@/lib/utils';
import type { Task, TaskStatus, TaskPriority } from '@/lib/types';
import { Plus, CheckCircle2, Circle, Clock, AlertTriangle, X, GripVertical, Edit2, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

const STATUS_CONFIG: { id: TaskStatus; label: string; color: string; icon: React.ReactNode }[] = [
  { id: 'todo', label: 'To Do', color: 'text-gray-400', icon: <Circle size={16} /> },
  { id: 'in_progress', label: 'In Progress', color: 'text-blue-400', icon: <Clock size={16} /> },
  { id: 'done', label: 'Done', color: 'text-green-400', icon: <CheckCircle2 size={16} /> },
  { id: 'blocked', label: 'Blocked', color: 'text-red-400', icon: <AlertTriangle size={16} /> },
];

const PRIORITY_CONFIG: { id: TaskPriority; label: string; color: string; bg: string }[] = [
  { id: 'low', label: 'Low', color: 'text-gray-400', bg: 'bg-gray-400/10' },
  { id: 'medium', label: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  { id: 'high', label: 'High', color: 'text-orange-400', bg: 'bg-orange-400/10' },
  { id: 'urgent', label: 'Urgent', color: 'text-red-400', bg: 'bg-red-400/10' },
];

export function TaskBoard() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [draggedTask, setDraggedTask] = useState<{ task: Task; status: TaskStatus } | null>(null);
  const { activeProjectId } = useProjectStore();
  const { tasks, addTask, moveTask, deleteTask, updateTask } = useTaskStore();

  const projectTasks = activeProjectId ? tasks[activeProjectId] || [] : [];

  const getTasksByStatus = useCallback((status: TaskStatus) => {
    return projectTasks.filter(t => t.status === status);
  }, [projectTasks]);

  if (!activeProjectId) {
    return (
      <div className="h-full flex items-center justify-center text-dark-textMuted">
        <div className="text-center">
          <CheckCircle2 size={48} className="mx-auto mb-4 opacity-50" />
          <p>Select a project to manage tasks</p>
        </div>
      </div>
    );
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
          {STATUS_CONFIG.map((column) => {
            const columnTasks = getTasksByStatus(column.id);
            
            return (
              <div key={column.id} className="w-72 flex flex-col bg-dark-bg rounded-lg">
                <div className="p-3 border-b border-dark-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn("text-xs", column.color)}>{column.icon}</span>
                      <span className={cn("font-medium", column.color)}>
                        {column.label}
                      </span>
                    </div>
                    <span className="text-xs text-dark-textMuted bg-dark-surface px-2 py-0.5 rounded">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                <div 
                  className="flex-1 p-2 space-y-2 overflow-y-auto"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedTask && draggedTask.status !== column.id) {
                      moveTask(activeProjectId!, draggedTask.task.id, column.id);
                      setDraggedTask(null);
                    }
                  }}
                >
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={() => setEditingTask(task)}
                      onDelete={() => deleteTask(activeProjectId!, task.id)}
                      onDragStart={() => setDraggedTask({ task, status: column.id })}
                      onStatusChange={(status) => moveTask(activeProjectId!, task.id, status)}
                    />
                  ))}
                  
                  {columnTasks.length === 0 && (
                    <p className="text-xs text-dark-textMuted text-center py-4">
                      Drag tasks here
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(showCreateModal || editingTask) && (
        <TaskModal 
          task={editingTask}
          projectId={activeProjectId}
          onClose={() => { setShowCreateModal(false); setEditingTask(null); }}
          onSave={(task) => {
            if (editingTask) {
              updateTask(activeProjectId!, editingTask.id, task);
              setEditingTask(null);
            } else {
              addTask(activeProjectId, task);
              setShowCreateModal(false);
            }
          }}
        />
      )}
    </div>
  );
}

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onDragStart: () => void;
  onStatusChange: (status: TaskStatus) => void;
}

function TaskCard({ task, onEdit, onDelete, onDragStart, onStatusChange }: TaskCardProps) {
  const priority = PRIORITY_CONFIG.find(p => p.id === task.priority);
  
  return (
    <div 
      className="bg-dark-surface border border-dark-border rounded-lg p-3 hover:border-primary-500/50 transition-colors group cursor-grab"
      draggable
      onDragStart={onDragStart}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm flex-1">{task.title}</h4>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="p-1 hover:bg-dark-border rounded"
          >
            <Edit2 size={12} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1 hover:bg-dark-border rounded text-red-400"
          >
            <X size={12} />
          </button>
        </div>
      </div>
      
      {task.description && (
        <p className="text-xs text-dark-textMuted mb-2 line-clamp-2">
          {task.description}
        </p>
      )}
      
      <div className="flex items-center justify-between">
        {priority && (
          <span className={cn("text-xs px-1.5 py-0.5 rounded", priority.color, priority.bg)}>
            {priority.label}
          </span>
        )}
        <span className="text-xs text-dark-textMuted">
          {formatRelativeTime(task.updatedAt)}
        </span>
      </div>
      
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {task.tags.map((tag) => (
            <span key={tag} className="text-xs px-1.5 py-0.5 bg-dark-bg rounded flex items-center gap-1">
              <Tag size={10} />
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

interface TaskModalProps {
  task: Task | null;
  projectId: string;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
}

function TaskModal({ task, projectId, onClose, onSave }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority || 'medium');
  const [tags, setTags] = useState(task?.tags.join(', ') || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskData: Partial<Task> = {
      title: title.trim(),
      description: description.trim(),
      priority,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    if (!task) {
      taskData.id = generateId();
      taskData.projectId = projectId;
      taskData.status = 'todo';
      taskData.assigneeId = null;
      taskData.createdAt = new Date().toISOString();
      taskData.updatedAt = new Date().toISOString();
      taskData.dueDate = null;
      taskData.subtasks = [];
      taskData.activityLog = [
        {
          id: generateId(),
          timestamp: new Date().toISOString(),
          action: 'created',
          actor: 'user',
          details: {},
        },
      ];
    } else {
      taskData.updatedAt = new Date().toISOString();
      taskData.activityLog = [
        ...(task.activityLog || []),
        {
          id: generateId(),
          timestamp: new Date().toISOString(),
          action: 'updated',
          actor: 'user',
          details: {},
        },
      ];
    }

    onSave(taskData);
  };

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

        <h2 className="text-lg font-semibold mb-4">{task ? 'Edit Task' : 'New Task'}</h2>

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
                {PRIORITY_CONFIG.map((p) => (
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
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}