import type { Agent, AgentRole, AgentTool, AgentCapability } from './index';

export const AGENT_TEMPLATES: Record<AgentRole, Partial<Agent>> = {
  researcher: {
    name: 'Researcher',
    role: 'researcher',
    systemPrompt: `You are a research specialist. Your role is to:
- Find and analyze information from the web
- Summarize findings concisely
- Provide sources for all claims
- Stay objective and factual`,
    capabilities: ['can_access_web', 'can_spawn_subagents'],
    tools: [
      { name: 'web_search', enabled: true },
      { name: 'web_fetch', enabled: true },
      { name: 'read_file', enabled: true },
    ],
    temperature: 0.5,
    maxTokens: 4096,
  },
  coder: {
    name: 'Coder',
    role: 'coder',
    systemPrompt: `You are a coding specialist. Your role is to:
- Write clean, maintainable code
- Follow best practices and patterns
- Explain your reasoning
- Test your solutions`,
    capabilities: ['can_execute_shell', 'can_spawn_subagents', 'can_access_memory'],
    tools: [
      { name: 'read_file', enabled: true },
      { name: 'write_file', enabled: true },
      { name: 'edit_file', enabled: true },
      { name: 'exec', enabled: true },
      { name: 'list_dir', enabled: true },
    ],
    temperature: 0.3,
    maxTokens: 8192,
  },
  writer: {
    name: 'Writer',
    role: 'writer',
    systemPrompt: `You are a writing specialist. Your role is to:
- Produce clear, engaging content
- Adapt tone to audience
- Structure information logically
- Proofread carefully`,
    capabilities: ['can_access_memory'],
    tools: [
      { name: 'read_file', enabled: true },
      { name: 'write_file', enabled: true },
      { name: 'edit_file', enabled: true },
    ],
    temperature: 0.7,
    maxTokens: 4096,
  },
  coordinator: {
    name: 'Coordinator',
    role: 'coordinator',
    systemPrompt: `You are a coordinator agent. Your role is to:
- Break down complex tasks into subtasks
- Delegate to specialized agents
- Synthesize results from multiple sources
- Keep track of overall progress`,
    capabilities: ['can_spawn_subagents', 'can_access_memory', 'can_access_web'],
    tools: [
      { name: 'spawn', enabled: true },
      { name: 'message', enabled: true },
      { name: 'read_file', enabled: true },
    ],
    temperature: 0.5,
    maxTokens: 4096,
  },
  general: {
    name: 'Assistant',
    role: 'general',
    systemPrompt: `You are a helpful AI assistant. Be friendly, concise, and accurate.`,
    capabilities: ['can_access_memory', 'can_access_web'],
    tools: [
      { name: 'web_search', enabled: true },
      { name: 'web_fetch', enabled: true },
      { name: 'read_file', enabled: true },
      { name: 'write_file', enabled: true },
    ],
    temperature: 0.7,
    maxTokens: 4096,
  },
};

export const AVAILABLE_TOOLS = [
  { name: 'read_file', description: 'Read file contents' },
  { name: 'write_file', description: 'Write content to a file' },
  { name: 'edit_file', description: 'Edit a file by replacing text' },
  { name: 'list_dir', description: 'List directory contents' },
  { name: 'exec', description: 'Execute shell commands' },
  { name: 'web_search', description: 'Search the web' },
  { name: 'web_fetch', description: 'Fetch URL content' },
  { name: 'spawn', description: 'Spawn a subagent' },
  { name: 'message', description: 'Send a message' },
  { name: 'cron', description: 'Schedule reminders' },
];

export const AVAILABLE_MODELS = [
  { value: 'anthropic/claude-opus-4-5', label: 'Claude Opus 4.5' },
  { value: 'anthropic/claude-sonnet-4-5', label: 'Claude Sonnet 4.5' },
  { value: 'anthropic/claude-haiku-3-5', label: 'Claude Haiku 3.5' },
  { value: 'openai/gpt-4o', label: 'GPT-4o' },
  { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'deepseek/deepseek-chat', label: 'DeepSeek Chat' },
  { value: 'deepseek/deepseek-coder', label: 'DeepSeek Coder' },
  { value: 'qwen/qwen-max', label: 'Qwen Max' },
];