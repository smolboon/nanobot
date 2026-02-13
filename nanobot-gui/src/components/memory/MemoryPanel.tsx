import { useState } from 'react';
import { Brain, Search, Plus, Trash2, Star, Clock, Tag, X, Save } from 'lucide-react';
import { generateId, formatRelativeTime } from '@/lib/utils';
import type { MemoryEntry } from '@/lib/types';
import { cn } from '@/lib/utils';

const DEMO_MEMORIES: MemoryEntry[] = [
  {
    id: '1',
    projectId: 'demo',
    key: 'user_preferences',
    value: JSON.stringify({ theme: 'dark', language: 'en', notifications: true }),
    category: 'preferences',
    importance: 5,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    accessedAt: new Date().toISOString(),
    accessCount: 15,
  },
  {
    id: '2',
    projectId: 'demo',
    key: 'current_project_context',
    value: 'Working on a web application with React frontend and Python backend',
    category: 'context',
    importance: 4,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    accessedAt: new Date().toISOString(),
    accessCount: 8,
  },
  {
    id: '3',
    projectId: 'demo',
    key: 'important_contacts',
    value: JSON.stringify([{ name: 'Alice', role: 'PM' }, { name: 'Bob', role: 'Dev' }]),
    category: 'contacts',
    importance: 3,
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    accessedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    accessCount: 5,
  },
];

export function MemoryPanel() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [memories, setMemories] = useState<MemoryEntry[]>(DEMO_MEMORIES);

  const categories = ['all', 'context', 'preferences', 'contacts', 'knowledge', 'notes'];

  const filteredMemories = memories.filter(memory => {
    const matchesSearch = 
      memory.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memory.value.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || memory.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = (id: string) => {
    setMemories(memories.filter(m => m.id !== id));
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      context: 'bg-blue-400/10 text-blue-400',
      preferences: 'bg-purple-400/10 text-purple-400',
      contacts: 'bg-green-400/10 text-green-400',
      knowledge: 'bg-yellow-400/10 text-yellow-400',
      notes: 'bg-cyan-400/10 text-cyan-400',
    };
    return colors[category] || 'bg-gray-400/10 text-gray-400';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain size={18} className="text-primary-500" />
            <h2 className="font-semibold">Memory</h2>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-primary-600 hover:bg-primary-500 rounded-lg text-sm transition-colors"
          >
            <Plus size={14} />
            <span>Add Memory</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-textMuted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memories..."
            className="w-full pl-9 pr-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm focus:outline-none focus:border-primary-500"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "px-2.5 py-1 rounded-full text-xs font-medium transition-colors capitalize",
                selectedCategory === category
                  ? "bg-primary-600 text-white"
                  : "bg-dark-bg text-dark-textMuted hover:bg-dark-border"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Memory List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredMemories.length === 0 ? (
          <div className="text-center text-dark-textMuted py-8">
            <Brain size={32} className="mx-auto mb-2 opacity-50" />
            <p>No memories found</p>
            <p className="text-xs mt-1">Add memories to help agents remember context</p>
          </div>
        ) : (
          filteredMemories.map((memory) => (
            <div
              key={memory.id}
              className="p-4 bg-dark-surface border border-dark-border rounded-lg hover:border-primary-500/50 transition-colors group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm">{memory.key}</h4>
                  <span className={cn("text-xs px-2 py-0.5 rounded", getCategoryColor(memory.category))}>
                    {memory.category}
                  </span>
                </div>
                
                <div className="flex items-center gap-1">
                  <div className="flex items-center gap-1 text-yellow-400">
                    {Array.from({ length: memory.importance }).map((_, i) => (
                      <Star key={i} size={12} fill="currentColor" />
                    ))}
                  </div>
                  <button
                    onClick={() => handleDelete(memory.id)}
                    className="p-1 opacity-0 group-hover:opacity-100 hover:bg-dark-border rounded transition-all"
                  >
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                </div>
              </div>
              
              <p className="text-sm text-dark-textMuted line-clamp-2 mb-3">
                {memory.value.length > 150 ? `${memory.value.slice(0, 150)}...` : memory.value}
              </p>
              
              <div className="flex items-center gap-4 text-xs text-dark-textMuted">
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {formatRelativeTime(memory.accessedAt)}
                </span>
                <span>Accessed {memory.accessCount} times</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateMemoryModal onClose={() => setShowCreateModal(false)} onSave={(memory) => {
          setMemories([...memories, { ...memory, id: generateId(), projectId: 'demo', createdAt: new Date().toISOString(), accessedAt: new Date().toISOString(), accessCount: 0 }]);
          setShowCreateModal(false);
        }} />
      )}
    </div>
  );
}

function CreateMemoryModal({ onClose, onSave }: { onClose: () => void; onSave: (memory: Omit<MemoryEntry, 'id' | 'projectId' | 'createdAt' | 'accessedAt' | 'accessCount'>) => void }) {
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const [category, setCategory] = useState('notes');
  const [importance, setImportance] = useState(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim() || !value.trim()) return;
    
    onSave({
      key: key.trim(),
      value: value.trim(),
      category,
      importance,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      <div className="relative bg-dark-surface border border-dark-border rounded-lg w-full max-w-md p-6 animate-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-dark-textMuted hover:text-dark-text">
          <X size={18} />
        </button>

        <h2 className="text-lg font-semibold mb-4">Add Memory</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Key</label>
            <input
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="memory_key"
              className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Value</label>
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Memory content..."
              rows={4}
              className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500"
              >
                <option value="context">Context</option>
                <option value="preferences">Preferences</option>
                <option value="contacts">Contacts</option>
                <option value="knowledge">Knowledge</option>
                <option value="notes">Notes</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Importance</label>
              <div className="flex items-center gap-1 py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setImportance(star)}
                    className="p-0.5"
                  >
                    <Star
                      size={18}
                      className={star <= importance ? 'text-yellow-400 fill-yellow-400' : 'text-dark-textMuted'}
                    />
                  </button>
                ))}
              </div>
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
              disabled={!key.trim() || !value.trim()}
              className="flex-1 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              <Save size={16} />
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}