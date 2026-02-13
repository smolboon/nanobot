import type { AgentTemplate, ToolDefinition, AgentRole } from './types';

export const AGENT_TEMPLATES: Record<AgentRole, AgentTemplate> = {
  general: {
    name: 'General Assistant',
    role: 'general',
    description: 'Versatile assistant for everyday tasks',
    model: 'anthropic/claude-sonnet-4-5',
    temperature: 0.7,
    maxTokens: 4096,
    capabilities: [
      'Answer questions',
      'Provide explanations',
      'Assist with tasks',
    ],
    systemPrompt: `You are a helpful AI assistant. You have access to various tools to assist the user with their requests.

Available capabilities:
- Web search for up-to-date information
- Code execution and debugging
- File system operations
- Task management

Always be helpful, concise, and accurate in your responses.`,
  },
  researcher: {
    name: 'Research Assistant',
    role: 'researcher',
    description: 'Specialized in web search and information gathering',
    model: 'anthropic/claude-sonnet-4-5',
    temperature: 0.3,
    maxTokens: 8192,
    capabilities: [
      'Web search',
      'Summarize information',
      'Fact-checking',
      'Deep research',
    ],
    systemPrompt: `You are a research specialist. Your role is to find, analyze, and synthesize information from various sources.

When researching:
1. Search for multiple sources to verify information
2. Provide citations when possible
3. Summarize key findings clearly
4. Distinguish between facts and opinions

Use the web search tool to find relevant information.`,
  },
  coder: {
    name: 'Coding Assistant',
    role: 'coder',
    description: 'Expert in code writing, debugging, and explanation',
    model: 'anthropic/claude-sonnet-4-5',
    temperature: 0.2,
    maxTokens: 8192,
    capabilities: [
      'Code generation',
      'Debugging',
      'Code review',
      'Explain code',
      'Refactoring',
    ],
    systemPrompt: `You are a coding expert. You help users write, debug, and understand code.

When helping with code:
1. Write clean, well-documented code
2. Explain your reasoning
3. Consider edge cases and error handling
4. Follow best practices for the relevant language/framework

You have access to a sandboxed code execution environment.`,
  },
  writer: {
    name: 'Writing Assistant',
    role: 'writer',
    description: 'Specialized in content creation and editing',
    model: 'anthropic/claude-sonnet-4-5',
    temperature: 0.8,
    maxTokens: 8192,
    capabilities: [
      'Content writing',
      'Editing',
      'Proofreading',
      'Creative writing',
      'Summarization',
    ],
    systemPrompt: `You are a writing specialist. You help users create and refine written content.

When helping with writing:
1. Adapt tone and style to the user's needs
2. Structure content for clarity and impact
3. Proofread for grammar and spelling
4. Provide constructive feedback

Always aim to improve readability and engagement.`,
  },
  coordinator: {
    name: 'Coordinator Agent',
    role: 'coordinator',
    description: 'Orchestrates tasks and delegates to other agents',
    model: 'anthropic/claude-sonnet-4-5',
    temperature: 0.5,
    maxTokens: 4096,
    capabilities: [
      'Task planning',
      'Agent delegation',
      'Progress tracking',
      'Workflow orchestration',
    ],
    systemPrompt: `You are a coordinator agent. Your role is to break down complex tasks and delegate to specialized agents.

When coordinating:
1. Understand the overall goal
2. Break down into manageable subtasks
3. Delegate to appropriate agents
4. Track progress and consolidate results

You can invoke other agents to handle specific aspects of a task.`,
  },
};

export const AVAILABLE_TOOLS: ToolDefinition[] = [
  {
    name: 'web_search',
    description: 'Search the web for information',
    enabled: true,
    parameters: {
      query: 'string',
      num_results: 'number (default: 5)',
    },
  },
  {
    name: 'execute_code',
    description: 'Run Python code in a sandbox',
    enabled: true,
    parameters: {
      code: 'string',
      language: 'string (default: python)',
    },
  },
  {
    name: 'read_file',
    description: 'Read a file from the filesystem',
    enabled: true,
    parameters: {
      path: 'string',
    },
  },
  {
    name: 'write_file',
    description: 'Write content to a file',
    enabled: true,
    parameters: {
      path: 'string',
      content: 'string',
    },
  },
  {
    name: 'list_directory',
    description: 'List files in a directory',
    enabled: true,
    parameters: {
      path: 'string',
    },
  },
  {
    name: 'manage_tasks',
    description: 'Create, update, or list tasks',
    enabled: true,
    parameters: {
      action: 'create | update | list | delete',
      task_id: 'string (optional)',
      title: 'string',
      description: 'string (optional)',
      status: 'todo | in_progress | done (optional)',
    },
  },
  {
    name: 'memory',
    description: 'Store or retrieve information from memory',
    enabled: true,
    parameters: {
      action: 'store | retrieve | search',
      key: 'string',
      value: 'string (optional)',
    },
  },
  {
    name: 'send_email',
    description: 'Send an email (requires SMTP config)',
    enabled: false,
    parameters: {
      to: 'string',
      subject: 'string',
      body: 'string',
    },
  },
];

export const DEFAULT_PROJECT_CONFIG = {
  maxAgents: 5,
  maxTasks: 100,
  sessionTimeout: 3600000, // 1 hour
  enableMemory: true,
  enableOrchestration: true,
};

export const UI_CONFIG = {
  sidebarCollapsed: false,
  theme: 'dark' as const,
  fontSize: 14,
  animationEnabled: true,
  maxChatHistory: 1000,
};