// ============== CORE TYPES ==============
export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  settings: ProjectSettings;
}

export interface ProjectSettings {
  defaultModel?: string;
  maxAgents?: number;
  enableMemory?: boolean;
  enableOrchestration?: boolean;
}

export interface Agent {
  id: string;
  projectId: string;
  name: string;
  role: AgentRole;
  model: string;
  systemPrompt: string;
  tools: AgentTool[];
  capabilities: string[];
  temperature: number;
  maxTokens: number;
  createdAt: string;
  updatedAt: string;
}

export type AgentRole = 'general' | 'researcher' | 'coder' | 'writer' | 'coordinator';

export interface AgentTool {
  name: string;
  enabled: boolean;
}

export interface ToolDefinition {
  name: string;
  description: string;
  enabled: boolean;
  parameters: Record<string, string>;
}

export interface AgentTemplate {
  name: string;
  role: AgentRole;
  description: string;
  model: string;
  temperature: number;
  maxTokens: number;
  capabilities: string[];
  systemPrompt: string;
}

// ============== TASK TYPES ==============
export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueDate: string | null;
  tags: string[];
  subtasks: Subtask[];
  activityLog: ActivityEntry[];
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'blocked';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

// ============== CHAT TYPES ==============
export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  reasoning?: string;
  toolCalls?: ToolCall[];
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  result?: string;
}

export interface ChatSession {
  id: string;
  projectId: string;
  agentId: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

// ============== WORKFLOW TYPES ==============
export interface OrchestrationWorkflow {
  id: string;
  projectId: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  triggers: WorkflowTrigger[];
  status: WorkflowStatus;
  createdAt: string;
  updatedAt: string;
}

export type WorkflowStatus = 'draft' | 'active' | 'paused' | 'completed';

export interface WorkflowNode {
  id: string;
  type: 'agent' | 'condition' | 'delay' | 'merge' | 'input' | 'output';
  config: Record<string, unknown>;
  position: { x: number; y: number };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  condition?: string;
}

export interface WorkflowTrigger {
  type: 'manual' | 'scheduled' | 'event';
  config: Record<string, unknown>;
}

// ============== ACTIVITY TYPES ==============
export interface ActivityEntry {
  id: string;
  timestamp: string;
  action: ActivityAction;
  actor: string;
  details: Record<string, unknown>;
}

export type ActivityAction = 
  | 'created'
  | 'updated'
  | 'deleted'
  | 'status_changed'
  | 'assigned'
  | 'commented'
  | 'agent_responded'
  | 'tool_executed'
  | 'orchestration_started'
  | 'orchestration_completed';

// ============== MEMORY TYPES ==============
export interface MemoryEntry {
  id: string;
  projectId: string;
  key: string;
  value: string;
  category: string;
  importance: number;
  createdAt: string;
  accessedAt: string;
  accessCount: number;
}

// ============== WEBSOCKET TYPES ==============
export interface WSMessage {
  type: string;
  payload: unknown;
  timestamp: string;
}

// ============== UI TYPES ==============
export type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';
export type TabType = 'chat' | 'tasks' | 'workflows' | 'activity' | 'memory' | 'settings';

// ============== PROVIDER TYPES ==============
export interface Provider {
  name: string;
  displayName: string;
  models: Model[];
  enabled: boolean;
}

export interface Model {
  id: string;
  name: string;
  provider: string;
  maxTokens: number;
  supportsVision?: boolean;
  supportsTools?: boolean;
}