import { useEffect, useRef, useCallback, useState } from 'react';
import type { WSMessage, ChatMessage } from './types';
import { generateId } from './utils';

const DEFAULT_WS_URL = 'ws://localhost:18790/ws';

type MessageHandler = (message: ChatMessage) => void;
type StatusHandler = (status: 'connected' | 'disconnected' | 'reconnecting') => void;

interface UseWebSocketOptions {
  url?: string;
  onMessage?: MessageHandler;
  onStatusChange?: StatusHandler;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    url = DEFAULT_WS_URL,
    onMessage,
    onStatusChange,
    reconnectInterval = 3000,
    maxReconnectAttempts = 5,
  } = options;

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('disconnected');

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WS] Connected to gateway');
        setStatus('connected');
        reconnectAttempts.current = 0;
        onStatusChange?.('connected');
      };

      ws.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          handleIncomingMessage(message);
        } catch (error) {
          console.error('[WS] Failed to parse message:', error);
        }
      };

      ws.onclose = (event) => {
        console.log('[WS] Connection closed:', event.code, event.reason);
        setStatus('disconnected');
        onStatusChange?.('disconnected');
        
        // Attempt reconnection
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          console.log(`[WS] Reconnecting in ${reconnectInterval}ms (attempt ${reconnectAttempts.current})`);
          setStatus('reconnecting');
          onStatusChange?.('reconnecting');
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectInterval);
        }
      };

      ws.onerror = (error) => {
        console.error('[WS] WebSocket error:', error);
      };
    } catch (error) {
      console.error('[WS] Failed to connect:', error);
    }
  }, [url, reconnectInterval, maxReconnectAttempts, onStatusChange]);

  const handleIncomingMessage = (wsMessage: WSMessage) => {
    switch (wsMessage.type) {
      case 'chat:receive':
        if (onMessage && wsMessage.payload) {
          const payload = wsMessage.payload as {
            content: string;
            sessionId: string;
            messageId?: string;
            reasoning?: string;
          };
          
          const message: ChatMessage = {
            id: wsMessage.payload && typeof wsMessage.payload === 'object' && 'messageId' in wsMessage.payload 
              ? (wsMessage.payload as any).messageId 
              : generateId(),
            sessionId: payload.sessionId || 'default',
            role: 'assistant',
            content: payload.content || '',
            timestamp: wsMessage.timestamp || new Date().toISOString(),
            reasoning: payload.reasoning,
          };
          
          onMessage(message);
        }
        break;
        
      case 'agent:result':
        console.log('[WS] Agent result:', wsMessage.payload);
        break;
        
      case 'system:error':
        console.error('[WS] System error:', wsMessage.payload);
        break;
        
      default:
        console.log('[WS] Unknown message type:', wsMessage.type);
    }
  };

  const sendMessage = useCallback((content: string, sessionId: string, agentId?: string) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) {
      console.error('[WS] Cannot send: not connected');
      return false;
    }

    const message: WSMessage = {
      type: 'chat:send',
      payload: {
        content,
        sessionId,
        agentId,
      },
      timestamp: new Date().toISOString(),
    };

    wsRef.current.send(JSON.stringify(message));
    return true;
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    reconnectAttempts.current = maxReconnectAttempts; // Prevent reconnection
    
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    setStatus('disconnected');
  }, [maxReconnectAttempts]);

  // Auto-connect on mount
  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    status,
    sendMessage,
    connect,
    disconnect,
    isConnected: status === 'connected',
  };
}

// Hook for use in components
export function useChatWebSocket(sessionId: string, agentId?: string) {
  const { sendMessage, status, isConnected, connect, disconnect } = useWebSocket({
    url: DEFAULT_WS_URL,
    maxReconnectAttempts: 10,
  });

  const send = useCallback((content: string) => {
    return sendMessage(content, sessionId, agentId);
  }, [sendMessage, sessionId, agentId]);

  return {
    send,
    status,
    isConnected,
    connect,
    disconnect,
  };
}