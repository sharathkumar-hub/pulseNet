import { Response } from 'express';

export type RealtimeEventType =
  | 'EMERGENCY_REQUEST_CREATED'
  | 'EMERGENCY_STATUS_UPDATED'
  | 'INVENTORY_UPDATED'
  | 'BLOOD_INVENTORY_UPDATED'
  | 'ORDER_CREATED'
  | 'ORDER_STATUS_UPDATED'
  | 'PAYMENT_UPDATED'
  | 'DONOR_AVAILABILITY_CHANGED'
  | 'NOTIFICATION_CREATED'
  | 'HEARTBEAT';

export interface RealtimeMessage {
  id: string;
  type: RealtimeEventType;
  data: any;
  timestamp: string;
}

class RealtimeService {
  private clients: Map<string, Response> = new Map();
  private eventHistory: RealtimeMessage[] = [];
  private maxHistory: number = 50;

  constructor() {
    // Send periodic heartbeat to keep connections alive
    setInterval(() => {
      this.broadcast('HEARTBEAT', { serverTime: new Date().toISOString() });
    }, 25000);
  }

  public addClient(clientId: string, res: Response, lastEventId?: string): void {
    this.clients.set(clientId, res);

    // Initial greeting / sync
    res.write(`event: CONNECTED\ndata: ${JSON.stringify({ clientId, connectedAt: new Date().toISOString() })}\n\n`);

    // Replay missed events if client provides Last-Event-ID
    if (lastEventId) {
      const lastIndex = this.eventHistory.findIndex((e) => e.id === lastEventId);
      if (lastIndex !== -1 && lastIndex < this.eventHistory.length - 1) {
        const missed = this.eventHistory.slice(lastIndex + 1);
        for (const msg of missed) {
          res.write(`id: ${msg.id}\nevent: ${msg.type}\ndata: ${JSON.stringify(msg.data)}\n\n`);
        }
      }
    }
  }

  public removeClient(clientId: string): void {
    this.clients.delete(clientId);
  }

  public getConnectedClientsCount(): number {
    return this.clients.size;
  }

  public broadcast(type: RealtimeEventType, data: any): void {
    const message: RealtimeMessage = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type,
      data,
      timestamp: new Date().toISOString(),
    };

    if (type !== 'HEARTBEAT') {
      this.eventHistory.push(message);
      if (this.eventHistory.length > this.maxHistory) {
        this.eventHistory.shift();
      }
    }

    const payload = `id: ${message.id}\nevent: ${message.type}\ndata: ${JSON.stringify(message.data)}\n\n`;

    for (const [clientId, clientRes] of this.clients.entries()) {
      try {
        clientRes.write(payload);
      } catch (err) {
        console.warn(`[PulseNet Realtime] Failed to deliver event to ${clientId}:`, err);
        this.clients.delete(clientId);
      }
    }
  }
}

export const realtimeService = new RealtimeService();
