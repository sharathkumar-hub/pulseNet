import { useEffect, useRef, useState, useCallback } from 'react';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' ? '/api' : 'http://localhost:5000/api');

export interface RealtimeEventPayload {
  type: string;
  data: any;
  id?: string;
  timestamp?: string;
}

export function useRealtimeStream(onEvent?: (event: RealtimeEventPayload) => void) {
  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<any>(null);

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const streamUrl = `${API_BASE_URL}/realtime/stream`;

    try {
      const es = new EventSource(streamUrl);
      eventSourceRef.current = es;

      es.onopen = () => {
        setIsConnected(true);
      };

      es.onerror = () => {
        setIsConnected(false);
        es.close();
        // Auto-reconnect after 4 seconds
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 4000);
      };

      // Listen for all PulseNet event types
      const eventTypes = [
        'CONNECTED',
        'EMERGENCY_REQUEST_CREATED',
        'EMERGENCY_STATUS_UPDATED',
        'INVENTORY_UPDATED',
        'BLOOD_INVENTORY_UPDATED',
        'ORDER_CREATED',
        'ORDER_STATUS_UPDATED',
        'PAYMENT_UPDATED',
        'DONOR_AVAILABILITY_CHANGED',
        'NOTIFICATION_CREATED',
      ];

      for (const eventType of eventTypes) {
        es.addEventListener(eventType, (e: MessageEvent) => {
          try {
            const data = JSON.parse(e.data);
            if (onEvent) {
              onEvent({ type: eventType, data, id: e.lastEventId });
            }
          } catch {
            // ignore non-json
          }
        });
      }
    } catch (err) {
      console.warn('[PulseNet Realtime] EventSource connection notice:', err);
    }
  }, [onEvent]);

  useEffect(() => {
    connect();

    return () => {
      clearTimeout(reconnectTimeoutRef.current);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [connect]);

  return { isConnected };
}
