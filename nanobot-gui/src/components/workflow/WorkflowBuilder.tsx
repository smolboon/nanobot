import { useState, useCallback } from 'react';
import { GitBranch, Play, Pause, Plus, X, Settings, Zap, Save, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrchestrationWorkflow, WorkflowNode, WorkflowEdge } from '@/lib/types';

const NODE_TYPES = [
  { id: 'agent', label: 'Agent', emoji: '🤖', description: 'Run an agent task' },
  { id: 'condition', label: 'Condition', emoji: '🔀', description: 'Branch based on logic' },
  { id: 'delay', label: 'Delay', emoji: '⏱️', description: 'Wait for a duration' },
  { id: 'merge', label: 'Merge', emoji: '🔗', description: 'Combine multiple branches' },
];

export function WorkflowBuilder() {
  const [isActive, setIsActive] = useState(false);
  const [workflows, setWorkflows] = useState<OrchestrationWorkflow[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<OrchestrationWorkflow | null>(null);
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragNode, setDragNode] = useState<{ type: string; x: number; y: number } | null>(null);

  const handleCreateWorkflow = () => {
    const newWorkflow: OrchestrationWorkflow = {
      id: `wf-${Date.now()}`,
      projectId: '',
      name: 'New Workflow',
      description: '',
      nodes: [],
      edges: [],
      triggers: [{ type: 'manual', config: {} }],
      status: 'draft',
    };
    setWorkflows([...workflows, newWorkflow]);
    setSelectedWorkflow(newWorkflow);
  };

  const handleAddNode = useCallback((type: string, x: number, y: number) => {
    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type: type as WorkflowNode['type'],
      config: getDefaultConfig(type),
      position: { x, y },
    };
    setNodes([...nodes, newNode]);
  }, [nodes]);

  const handleDragStart = (type: string) => {
    setIsDragging(true);
    setDragNode({ type, x: 0, y: 0 });
  };

  const handleDragMove = (e: React.MouseEvent) => {
    if (!isDragging || !dragNode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setDragNode({
      ...dragNode,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleDragEnd = (e: React.MouseEvent) => {
    if (!isDragging || !dragNode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - 75;
    const y = e.clientY - rect.top - 25;
    handleAddNode(dragNode.type, Math.max(0, x), Math.max(0, y));
    setIsDragging(false);
    setDragNode(null);
  };

  const handleNodeClick = (nodeId: string) => {
    setSelectedNode(nodeId === selectedNode ? null : nodeId);
  };

  const handleNodeDrag = (nodeId: string, dx: number, dy: number) => {
    setNodes(nodes.map(n => 
      n.id === nodeId 
        ? { ...n, position: { x: n.position.x + dx, y: n.position.y + dy } }
        : n
    ));
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes(nodes.filter(n => n.id !== nodeId));
    setEdges(edges.filter(e => e.source !== nodeId && e.target !== nodeId));
    if (selectedNode === nodeId) setSelectedNode(null);
  };

  const getNodeLabel = (type: string) => NODE_TYPES.find(n => n.id === type)?.label || type;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitBranch size={18} className="text-primary-500" />
          <h2 className="font-semibold">Workflow Builder</h2>
          {selectedWorkflow && (
            <span className="text-dark-textMuted text-sm ml-2">
              / {selectedWorkflow.name}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {!selectedWorkflow && (
            <button
              onClick={handleCreateWorkflow}
              className="flex items-center gap-2 px-3 py-1.5 bg-primary-600 hover:bg-primary-500 rounded-lg text-sm transition-colors"
            >
              <Plus size={14} />
              <span>New Workflow</span>
            </button>
          )}
          
          {selectedWorkflow && (
            <>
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
                    <span>Deactivate</span>
                  </>
                ) : (
                  <>
                    <Play size={14} />
                    <span>Activate</span>
                  </>
                )}
              </button>
              
              <button
                onClick={() => {
                  setSelectedWorkflow(null);
                  setNodes([]);
                  setEdges([]);
                }}
                className="p-2 hover:bg-dark-border rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div 
        className="flex-1 bg-dark-bg relative overflow-hidden"
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={() => { setIsDragging(false); setDragNode(null); }}
      >
        {/* Grid background */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle, #3f3f46 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Nodes */}
        {selectedWorkflow && nodes.map((node) => (
          <div
            key={node.id}
            className={cn(
              "absolute cursor-move rounded-lg border-2 p-3 min-w-[150px] transition-colors",
              selectedNode === node.id 
                ? "border-primary-500 bg-primary-500/10" 
                : "border-dark-border bg-dark-surface hover:border-primary-400"
            )}
            style={{
              left: node.position.x,
              top: node.position.y,
            }}
            onClick={() => handleNodeClick(node.id)}
            onMouseDown={(e) => {
              if (e.button !== 0) return;
              const startX = e.clientX;
              const startY = e.clientY;
              const nodeStartX = node.position.x;
              const nodeStartY = node.position.y;
              
              const handleMouseMove = (moveEvent: MouseEvent) => {
                handleNodeDrag(node.id, moveEvent.clientX - startX, moveEvent.clientY - startY);
              };
              
              const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
              };
              
              document.addEventListener('mousemove', handleMouseMove);
              document.addEventListener('mouseup', handleMouseUp);
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{NODE_TYPES.find(n => n.id === node.type)?.emoji}</span>
              <span className="font-medium text-sm">{getNodeLabel(node.type)}</span>
            </div>
            <div className="text-xs text-dark-textMuted">
              {node.id}
            </div>
            {selectedNode === node.id && (
              <button
                onClick={(e) => { e.stopPropagation(); handleDeleteNode(node.id); }}
                className="absolute -top-2 -right-2 p-1 bg-red-600 rounded-full hover:bg-red-500"
              >
                <X size={10} />
              </button>
            )}
          </div>
        ))}

        {/* Drag preview */}
        {isDragging && dragNode && (
          <div
            className="absolute pointer-events-none opacity-50 rounded-lg border-2 border-primary-500 bg-primary-500/20 p-3 min-w-[150px]"
            style={{ left: dragNode.x - 75, top: dragNode.y - 25 }}
          >
            <span className="text-sm">{NODE_TYPES.find(n => n.id === dragNode.type)?.emoji}</span>
          </div>
        )}

        {/* Empty state */}
        {!selectedWorkflow && (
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
                onClick={handleCreateWorkflow}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-lg transition-colors mx-auto"
              >
                <Plus size={16} />
                <span>Create Workflow</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Node Palette */}
      {selectedWorkflow && (
        <div className="h-40 border-t border-dark-border bg-dark-surface p-4">
          <h3 className="text-sm font-medium mb-3">Drag nodes to canvas</h3>
          <div className="grid grid-cols-4 gap-3">
            {NODE_TYPES.map((node) => (
              <button
                key={node.type}
                onMouseDown={() => handleDragStart(node.type)}
                className="flex flex-col items-center gap-2 p-3 bg-dark-bg hover:bg-dark-border rounded-lg transition-colors border border-dark-border hover:border-primary-500 cursor-grab active:cursor-grabbing"
              >
                <span className="text-2xl">{node.emoji}</span>
                <div className="text-center">
                  <div className="text-sm font-medium">{node.label}</div>
                  <div className="text-xs text-dark-textMuted">{node.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getDefaultConfig(type: string): WorkflowNode['config'] {
  switch (type) {
    case 'agent':
      return { agentId: '' };
    case 'condition':
      return { condition: '' };
    case 'delay':
      return { delayMs: 5000 };
    case 'merge':
      return { mergeStrategy: 'first' };
    default:
      return {};
  }
}