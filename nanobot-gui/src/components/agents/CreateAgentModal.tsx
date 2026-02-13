import { useState } from 'react';
import { useAgentStore, useProjectStore } from '../../stores';
import { generateId } from '../../lib/utils';
import { AGENT_TEMPLATES, AVAILABLE_TOOLS } from '../../lib/models';
import type { Agent, AgentRole, AgentTool } from '../../lib/types';
import { X, Bot, Check } from 'lucide-react';
import { cn } from '../../lib/utils';

interface CreateAgentModalProps {
  onClose: () => void;
}

export function CreateAgentModal({ onClose }: CreateAgentModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<AgentRole>('general');
  const [selectedTools, setSelectedTools] = useState<Set<string>>(new Set());
  const { addAgent } = useAgentStore();
  const { activeProjectId } = useProjectStore();

  const template = AGENT_TEMPLATES[role];

  const handleToolToggle = (toolName: string) => {
    const newTools = new Set(selectedTools);
    if (newTools.has(toolName)) {
      newTools.delete(toolName);
    } else {
      newTools.add(toolName);
    }
    setSelectedTools(newTools);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !activeProjectId) return;

    const tools: AgentTool[] = AVAILABLE_TOOLS.map(t => ({
      name: t.name,
      enabled: selectedTools.has(t.name),
    }));

    const newAgent: Agent = {
      id: generateId(),
      projectId: activeProjectId,
      name: name.trim(),
      role,
      model: template.model || 'anthropic/claude-sonnet-4-5',
      systemPrompt: template.systemPrompt || '',
      tools,
      capabilities: template.capabilities || [],
      temperature: template.temperature || 0.7,
      maxTokens: template.maxTokens || 4096,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addAgent(activeProjectId, newAgent);
    onClose();
  };

  const roles: { id: AgentRole; label: string; emoji: string; description: string }[] = [
    { id: 'general', label: 'General', emoji: '🤖', description: 'Versatile assistant for everyday tasks' },
    { id: 'researcher', label: 'Researcher', emoji: '🔍', description: 'Web search and information gathering' },
    { id: 'coder', label: 'Coder', emoji: '💻', description: 'Code writing and debugging' },
    { id: 'writer', label: 'Writer', emoji: '✍️', description: 'Content creation and editing' },
    { id: 'coordinator', label: 'Coordinator', emoji: '🎯', description: 'Task orchestration and delegation' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      <div className="relative bg-dark-surface border border-dark-border rounded-lg w-full max-w-2xl p-6 animate-in max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-dark-textMuted hover:text-dark-text"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary-600/20 rounded-lg">
            <Bot size={24} className="text-primary-500" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Create Agent</h2>
            <p className="text-sm text-dark-textMuted">Design a specialized AI agent</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Agent Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Research Agent"
              className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500"
              autoFocus
            />
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Role</label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-all",
                    role === r.id
                      ? "border-primary-500 bg-primary-500/10"
                      : "border-dark-border hover:border-dark-textMuted"
                  )}
                >
                  <span className="text-2xl">{r.emoji}</span>
                  <span className="text-xs font-medium">{r.label}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-dark-textMuted mt-2">
              {roles.find(r => r.id === role)?.description}
            </p>
          </div>

          {/* Tools Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Tools</label>
            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_TOOLS.map((tool) => (
                <button
                  key={tool.name}
                  type="button"
                  onClick={() => handleToolToggle(tool.name)}
                  className={cn(
                    "flex items-center gap-2 p-2 rounded-lg border transition-all text-left",
                    selectedTools.has(tool.name)
                      ? "border-primary-500 bg-primary-500/10"
                      : "border-dark-border hover:border-dark-textMuted"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 rounded border flex items-center justify-center",
                    selectedTools.has(tool.name)
                      ? "bg-primary-500 border-primary-500"
                      : "border-dark-textMuted"
                  )}>
                    {selectedTools.has(tool.name) && <Check size={10} />}
                  </div>
                  <span className="text-sm">{tool.name.replace(/_/g, ' ')}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="p-4 bg-dark-bg rounded-lg border border-dark-border">
            <h4 className="text-sm font-medium mb-2">Agent Preview</h4>
            <div className="text-sm text-dark-textMuted space-y-1">
              <p><strong>Role:</strong> {role}</p>
              <p><strong>Temperature:</strong> {template.temperature}</p>
              <p><strong>Max Tokens:</strong> {template.maxTokens}</p>
              <p><strong>Capabilities:</strong> {template.capabilities?.join(', ') || 'None'}</p>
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
              disabled={!name.trim()}
              className="flex-1 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Create Agent
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}