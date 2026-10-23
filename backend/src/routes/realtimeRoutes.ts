import { Router, Request, Response } from 'express';
import { realtimeService } from '../services/realtimeService.js';

const router = Router();

router.get('/stream', (req: Request, res: Response) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
    'Access-Control-Allow-Origin': req.headers.origin || '*',
    'Access-Control-Allow-Credentials': 'true',
  });

  const clientId = `client_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const lastEventId = req.headers['last-event-id'] as string | undefined;

  realtimeService.addClient(clientId, res, lastEventId);

  req.on('close', () => {
    realtimeService.removeClient(clientId);
  });
});

router.get('/status', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    connectedClients: realtimeService.getConnectedClientsCount(),
    service: 'PulseNet Realtime SSE Stream',
  });
});

export default router;
