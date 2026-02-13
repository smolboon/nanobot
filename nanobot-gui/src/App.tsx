import { useEffect } from 'react';
import { useProjectStore, useAgentStore, useTaskStore, useUIStore } from './stores';
import { Sidebar } from './components/layout/Sidebar';
import { ChatPanel } from './components/chat/ChatPanel';
import { TaskBoard } from './components/task-board/TaskBoard';
import { WorkflowBuilder } from './components/workflow/WorkflowBuilder';
import { ActivityLog } from './components/activity/ActivityLog';
import { MemoryPanel } from './components/memory/MemoryPanel';
import { SettingsPanel } from './components/settings/SettingsPanel';
import { generateId } from './lib/utils';

// Demo data initializer
function initializeDemoData() {
  const { projects, activeProjectId, addProject, setActiveProject } = useProjectStore.getState();
  const { agents, addAgent } = useAgentStore.getState();
  const { tasks, addTask } = useTaskStore.getState();
  
  // Create demo project if none exists
  if (projects.length === 0) {
    const demoProjectId = generateId();
    const demoProject = {
      id: demoProjectId,
      name: 'Demo Project',
      description: 'A demo project to get started',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      settings: {
        defaultModel: 'anthropic/claude-sonnet-4-5',
        maxAgents: 5,
        enableMemory: true,
        enableOrchestration: true,
      },
    };
    
    addProject(demoProject);
    setActiveProject(demoProjectId);
    
    // Add demo agent
    const demoAgent = {
      id: generateId(),
      projectId: demoProjectId,
      name: 'Assistant',
      role: 'general' as const,
      model: 'anthropic/claude-sonnet-4-5',
      systemPrompt: 'You are a helpful AI assistant.',
      tools: [
        { name: 'web_search', enabled: true },
        { name: 'execute_code', enabled: true },
        { name: 'manage_tasks', enabled: true },
      ],
      capabilities: ['General assistance', 'Research', 'Coding'],
      temperature: 0.7,
      maxTokens: 4096,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    addAgent(demoProjectId, demoAgent);
    
    // Set active agent
    useAgentStore.getState().setActiveAgent(demoAgent.id);
    
    // Add demo tasks
    const demoTasks = [
      {
        id: generateId(),
        projectId: demoProjectId,
        title: 'Explore nanobot features',
        description: 'Try out the chat, task board, and workflow features',
        status: 'in_progress' as const,
        priority: 'medium' as const,
        assigneeId: null,
        dueDate: null,
        tags: ['getting-started'],
        subtasks: [],
        activityLog: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: generateId(),
        projectId: demoProjectId,
        title: 'Configure an AI agent',
        description: 'Create a specialized agent for your needs',
        status: 'todo' as const,
        priority: 'low' as const,
        assigneeId: null,
        dueDate: null,
        tags: ['setup'],
        subtasks: [],
        activityLog: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: generateId(),
        projectId: demoProjectId,
        title: 'Build a workflow',
        description: 'Create an automated workflow to chain agents',
        status: 'todo' as const,
        priority: 'medium' as const,
        assigneeId: null,
        dueDate: null,
        tags: ['automation'],
        subtasks: [],
        activityLog: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    
    demoTasks.forEach(task => addTask(demoProjectId, task));
  } else if (!activeProjectId) {
    // Set first project as active
    setActiveProject(projects[0].id);
    
    // Set first agent as active
    const projectAgents = agents[projects[0].id];
    if (projectAgents && projectAgents.length > 0) {
      useAgentStore.getState().setActiveAgent(projectAgents[0].id);
    }
  }
}

function App() {
  const { sidebarCollapsed, activeTab } = useUIStore();
  
  useEffect(() => {
    initializeDemoData();
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'chat':
        return <ChatPanel />;
      case 'tasks':
        return <TaskBoard />;
      case 'workflows':
        return <WorkflowBuilder />;
      case 'activity':
        return <ActivityLog />;
      case 'memory':
        return <MemoryPanel />;
      case 'settings':
        return <SettingsPanel />;
      default:
        return <ChatPanel />;
    }
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-dark-bg text-dark-text">
      <Sidebar collapsed={sidebarCollapsed} />
      <main className="flex-1 flex flex-col overflow-hidden">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;