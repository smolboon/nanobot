import { useState, useRef, useEffect, useCallback } from 'react';
import { useChatStore, useProjectStore, useAgentStore, useUIStore } from '../../stores';
import { useChat } from '../../hooks/useChat';
import { generateId, formatRelativeTime } from '../../lib/utils';
import { Send, Bot, User, Loader2, Wifi, WifiOff, Trash2 } from 'lucide-react';
import type { ChatMessage } from '../../lib/types';
import { cn } from '../../lib/utils';

export function ChatPanel() {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { activeProjectId } = useProjectStore();
  const { agents, activeAgentId } = useAgentStore();
  const { setActiveTab } = useUIStore();
  
  // Use the chat hook with WebSocket
  const { 
    messages, 
    isTyping, 
    isConnected,
    sendMessage, 
    clearSession,
    connectionStatus 
  } = useChat();

  const currentAgent = agents[activeProjectId || '']?.find(a => a.id === activeAgentId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !activeProjectId || !activeAgentId) return;
    await sendMessage(input.trim(), activeAgentId);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    if (confirm('Clear all messages in this session?')) {
      clearSession();
    }
  };

  // Connection status indicator
  const ConnectionIndicator = () => (
    <div className={cn(
      "flex items-center gap-1.5 px-2 py-1 rounded text-xs",
      isConnected 
        ? "bg-green-500/10 text-green-400" 
        : "bg-yellow-500/10 text-yellow-400"
    )}>
      {isConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
      <span>{isConnected ? 'Connected' : 'Offline'}</span>
    </div>
  );

  if (!activeProjectId) {
    return (
      <div className="h-full flex items-center justify-center text-dark-textMuted">
        <div className="text-center">
          <Bot size={48} className="mx-auto mb-4 opacity-50" />
          <p>Select or create a project to start chatting</p>
        </div>
      </div>
    );
  }

  if (!activeAgentId) {
    return (
      <div className="h-full flex items-center justify-center text-dark-textMuted">
        <div className="text-center">
          <Bot size={48} className="mx-auto mb-4 opacity-50" />
          <p>Select an agent to start chatting</p>
          <button 
            onClick={() => setActiveTab('chat')}
            className="mt-4 text-primary-500 hover:underline text-sm"
          >
            Or create one in the chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-primary-500" />
          <span className="font-medium">{currentAgent?.name || 'Agent'}</span>
          {currentAgent?.role && (
            <span className="text-dark-textMuted text-sm">({currentAgent.role})</span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <ConnectionIndicator />
          {messages.length > 0 && (
            <button
              onClick={handleClear}
              className="p-1.5 hover:bg-dark-border rounded transition-colors text-dark-textMuted"
              title="Clear chat"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-dark-textMuted">
            <div className="text-center max-w-md">
              <Bot size={48} className="mx-auto mb-4 opacity-50" />
              <p className="mb-2">Start a conversation with {currentAgent?.name || 'your agent'}</p>
              <p className="text-sm">
                {isConnected 
                  ? 'Connected to gateway - messages will be processed by the AI agent'
                  : 'Not connected - using simulated responses'
                }
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))
        )}
        
        {isTyping && (
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary-600/20 rounded-lg">
              <Bot size={16} className="text-primary-500" />
            </div>
            <div className="flex items-center gap-1 text-dark-textMuted">
              <Loader2 size={14} className="animate-spin" />
              <span className="text-sm">Thinking...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-dark-border">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
            className="flex-1 px-4 py-2.5 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500 resize-none"
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
        
        {!isConnected && (
          <p className="text-xs text-yellow-500 mt-2 text-center">
            Gateway offline - responses are simulated
          </p>
        )}
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <div className={cn(
      "flex items-start gap-3",
      isUser ? "flex-row-reverse" : "flex-row"
    )}>
      <div className={cn(
        "p-2 rounded-lg shrink-0",
        isUser ? "bg-primary-600" : "bg-dark-border"
      )}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>
      
      <div className={cn("max-w-[70%] flex flex-col", isUser ? "items-end" : "items-start")}>
        <div className={cn(
          "px-4 py-2.5 rounded-lg",
          isUser ? "bg-primary-600" : "bg-dark-surface border border-dark-border"
        )}>
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        
        {message.reasoning && (
          <p className="mt-1 text-xs text-dark-textMuted italic max-w-full">
            💭 {message.reasoning}
          </p>
        )}
        
        <p className="mt-1 text-xs text-dark-textMuted">
          {formatRelativeTime(message.timestamp)}
        </p>
      </div>
    </div>
  );
}