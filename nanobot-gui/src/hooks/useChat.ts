import { useCallback } from 'react';
import { useChatStore, useUIStore } from '../stores';
import { useWebSocket } from '../lib/websocket';
import { generateId } from '../lib/utils';
import type { ChatMessage } from '../lib/types';

export function useChat() {
  const { 
    messages, 
    activeSessionId, 
    isTyping, 
    addMessage, 
    setMessages, 
    setTyping, 
    setActiveSession, 
    clearMessages 
  } = useChatStore();
  
  const { connectionStatus, setConnectionStatus } = useUIStore();

  // Create WebSocket connection
  const ws = useWebSocket({
    onStatusChange: (status) => {
      setConnectionStatus(status === 'connected' ? 'connected' : 'disconnected');
    },
    onMessage: (message) => {
      if (activeSessionId) {
        addMessage(activeSessionId, message);
      }
      setTyping(false);
    },
  });

  const sessionMessages = activeSessionId ? messages[activeSessionId] || [] : [];

  const createSession = useCallback(() => {
    const sessionId = generateId();
    setActiveSession(sessionId);
    return sessionId;
  }, [setActiveSession]);

  const sendMessage = useCallback(async (content: string, agentId?: string) => {
    if (!content.trim()) return;

    // Create session if needed
    const sessionId = activeSessionId || createSession();
    
    // Create user message
    const userMessage: ChatMessage = {
      id: generateId(),
      sessionId,
      role: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    // Add user message to store
    addMessage(sessionId, userMessage);
    setTyping(true);

    // Try to send via WebSocket
    const sent = ws.send(content, sessionId, agentId);

    if (!sent) {
      // WebSocket not connected - simulate response for demo
      console.log('[Chat] WebSocket not connected, simulating response');
      setTimeout(() => {
        const agentMessage: ChatMessage = {
          id: generateId(),
          sessionId,
          role: 'assistant',
          content: getSimulatedResponse(content),
          timestamp: new Date().toISOString(),
        };
        addMessage(sessionId, agentMessage);
        setTyping(false);
      }, 1000 + Math.random() * 1000);
    }

    // For WebSocket mode, responses come via onMessage callback
  }, [activeSessionId, createSession, addMessage, setTyping, ws]);

  const clearSession = useCallback(() => {
    if (activeSessionId) {
      clearMessages(activeSessionId);
    }
  }, [activeSessionId, clearMessages]);

  return {
    messages: sessionMessages,
    isTyping,
    isConnected: ws.isConnected,
    sendMessage,
    clearSession,
    connectionStatus: ws.status,
  };
}

// Simulated responses when WebSocket is not available
function getSimulatedResponse(input: string): string {
  const lower = input.toLowerCase();
  
  if (lower.includes('hello') || lower.includes('hi')) {
    return "Hello! I'm your nanobot assistant. How can I help you today?";
  }
  
  if (lower.includes('help')) {
    return `I can help you with many tasks:

• **Research** - Search the web and summarize information
• **Coding** - Write, debug, and explain code
• **Writing** - Create and edit content
• **Tasks** - Manage your todo list
• **Automation** - Set up workflows and schedules

Just tell me what you need!`;
  }
  
  if (lower.includes('weather')) {
    return "I can check the weather for you! Just tell me which city you'd like to know about.";
  }
  
  if (lower.includes('task') || lower.includes('todo')) {
    return "I can help you manage tasks! Use the Task Board tab to create and track tasks. You can also ask me to add tasks like: 'Add task: Review PR #123'";
  }
  
  // Default response
  return `I received your message: "${input}"

This is a simulated response because the WebSocket connection to the gateway isn't active. 

To connect to the real nanobot gateway:
1. Start the gateway: \`nanobot gateway\`
2. Make sure it's running on ws://localhost:18790/ws

Then I'll be able to help you with actual tasks using the full nanobot agent capabilities!`;
}