// ============ CORE TYPES ============

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  agentIds: string[];
  taskIds: string[];
  settings: ProjectSettings;
  memory: ProjectMemory;
  workflows: string[];
}

export interface ProjectSettings {
  defaultModel: string;
  memoryEnabled: boolean;
  autoSave: boolean;
}

export interface ProjectMemory {
  sharedContext: string;
  lastSummary: string;
}

export type AgentRole = 'researcher' | 'coder' | 'writer' | 'coordinator' | 'general';

export interface Agent {
  id: string;
  projectId: string;
  name: string;
  role: AgentRole;
  model: string;
  systemPrompt: string;
  tools: AgentTool[];
  capabilities: AgentCapability[];
  temperature: number;
  maxTokens: number;
  createdAt: string;
  updatedAt: string;
}

export interface AgentTool {
  name: string;
  enabled: boolean;
  config?: Record<string, unknown>;
}

export type AgentCapability = 
  | 'can_spawn_subagents' 
  | 'can_access_memory' 
  | 'can_execute_shell'
  | 'can_access_web';

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
  subtasks: Subtask[];
  activityLog: ActivityEntry[];
  tags: string[];
}

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'blocked';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  action: ActivityAction;
  actor: 'user' | string;
  details: Record<string, unknown>;
}

export type ActivityAction =
  | 'created' | 'updated' | 'deleted' | 'status_changed'
  | 'assigned' | 'commented' | 'agent_responded'
  | 'tool_executed' | 'orchestration_started' | 'orchestration_completed';

// ============ CHAT TYPES ============

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
  reasoning?: string;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface ToolResult {
  toolCallId: string;
  name: string;
  result: string;
  success: boolean;
}

export interface ChatSession {
  id: string;
  projectId: string;
  agentId: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  context: string;
}

// ============ ORCHESTRATION TYPES ============

export interface OrchestrationWorkflow {
  id: string;
  projectId: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  triggers: WorkflowTrigger[];
  status: WorkflowStatus;
}

export interface WorkflowNode {
  id: string;
  type: 'agent' | 'condition' | 'delay' | 'merge';
  config: WorkflowNodeConfig;
  position: { x: number; y: number };
}

export interface WorkflowNodeConfig {
  agentId?: string;
  condition?: string;
  delayMs?: number;
  mergeStrategy?: 'first' | 'all' | 'consensus';
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  condition?: string;
}

export interface WorkflowTrigger {
  type: 'manual' | 'on_task_created' | 'on_message' | 'scheduled';
  config: Record<string, unknown>;
}

export type WorkflowStatus = 'draft' | 'active' | 'paused' | 'completed';

// ============ WEBSOCKET TYPES ============

export interface WSMessage {
  type: WSMessageType;
  payload: unknown;
  requestId?: string;
  timestamp: string;
}

export type WSMessageType =
  | 'chat:send' | 'chat:receive' | 'chat:typing'
  | 'agent:spawn' | 'agent:result'
  | 'task:update' | 'event:activity'
  | 'system:error' | 'system:connected';

// ============ UI STATE TYPES ============

export type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';
export type TabType = 'chat' | 'tasks' | 'workflows' | 'activity' | 'memory' | 'settings';