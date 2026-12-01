import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';
import { WebSocketNotification } from '@/types/notification';

interface WebSocketContextType {
  isConnected: boolean;
  lastMessage: WebSocketNotification | null;
}

const WebSocketContext = createContext<WebSocketContextType>({
  isConnected: false,
  lastMessage: null,
});

export const useWebSocket = () => useContext(WebSocketContext);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, accessToken } = useAuthStore();
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketNotification | null>(null);
  const stompClientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user || !accessToken) {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
        setIsConnected(false);
      }
      return;
    }

    const wsUrl = new URL(import.meta.env.VITE_WS_URL || '/ws', window.location.origin).href;

    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
      debug: () => {
        // quiet in production
      },
      reconnectDelay: 10000, // 10s backoff
      heartbeatIncoming: 15000,
      heartbeatOutgoing: 15000,
      onConnect: () => {
        setIsConnected(true);

        // 1. Subscribe to user-specific notifications
        client.subscribe('/user/queue/notifications', (message: IMessage) => {
          handleIncomingNotification(message);
        });

      },
      onDisconnect: () => {
        setIsConnected(false);
      },
      onStompError: (frame) => {
        console.warn('STOMP error:', frame.headers['message']);
        setIsConnected(false);
      },
    });

    const handleIncomingNotification = (message: IMessage) => {
      try {
        const payload: WebSocketNotification = JSON.parse(message.body);
        setLastMessage(payload);

        // Toast feedback
        toast((t) => (
          <div
            onClick={() => {
              toast.dismiss(t.id);
              if (payload.referenceType && payload.referenceId) {
                const target = getDeepLink(payload.referenceType, payload.referenceId);
                if (target) window.location.href = target;
              }
            }}
            className="cursor-pointer"
          >
            <p className="font-semibold text-sm text-slate-900">{payload.title}</p>
            <p className="text-xs text-slate-600 mt-0.5">{payload.message}</p>
          </div>
        ), {
          duration: 5000,
          position: 'top-right',
        });

        // Invalidate appropriate TanStack queries
        queryClient.invalidateQueries({ queryKey: ['notifications'] });

        if (payload.referenceType === 'COMPLAINT') {
          queryClient.invalidateQueries({ queryKey: ['complaints'] });
          if (payload.referenceId) {
            queryClient.invalidateQueries({ queryKey: ['complaint', payload.referenceId] });
          }
        } else if (payload.referenceType === 'SERVICE_REQUEST') {
          queryClient.invalidateQueries({ queryKey: ['service-requests'] });
          queryClient.invalidateQueries({ queryKey: ['service-request', payload.referenceId] });
        } else if (payload.referenceType === 'BOOKING') {
          queryClient.invalidateQueries({ queryKey: ['bookings-all'] });
          queryClient.invalidateQueries({ queryKey: ['bookings-me'] });
        } else if (payload.referenceType === 'EVENT') {
          queryClient.invalidateQueries({ queryKey: ['events'] });
        } else if (payload.referenceType === 'CERTIFICATE') {
          queryClient.invalidateQueries({ queryKey: ['my-certificates'] });
        } else if (payload.referenceType === 'NOTICE') {
          queryClient.invalidateQueries({ queryKey: ['notices'] });
        }
      } catch (err) {
        console.error('Failed to parse WebSocket notification payload:', err);
      }
    };

    client.activate();
    stompClientRef.current = client;

    return () => {
      client.deactivate();
      stompClientRef.current = null;
      setIsConnected(false);
    };
  }, [isAuthenticated, user?.id, accessToken, queryClient]);

  const getDeepLink = (referenceType: string, referenceId: string): string | null => {
    switch (referenceType.toUpperCase()) {
      case 'COMPLAINT':
        return `/complaints/${referenceId}`;
      case 'SERVICE_REQUEST':
        return `/requests/${referenceId}`;
      case 'BOOKING':
        return `/bookings`;
      case 'EVENT':
        return `/events/${referenceId}`;
      case 'NOTICE':
        return `/notices`;
      case 'CERTIFICATE':
        return `/certificates`;
      default:
        return null;
    }
  };

  return (
    <WebSocketContext.Provider value={{ isConnected, lastMessage }}>
      {children}
    </WebSocketContext.Provider>
  );
};
