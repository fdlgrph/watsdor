import express from 'express';
import http from 'http';
import path from 'path';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import apiRouter from './src/routes/api';
import { setSocketServer, addLog } from './src/helpers/logger';
import { setBaileysSocket } from './src/services/baileys.service';
import { setBroadcastSocket } from './src/services/broadcast.service';
import { getSystemMetrics } from './src/services/metrics.service';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
  });

  const PORT = 3000;

  // Bind sockets to helper channels
  setSocketServer(io);
  setBaileysSocket(io);
  setBroadcastSocket(io);

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // API Routes FIRST
  app.use('/api', apiRouter);

  // Realtime Socket.io connections
  io.on('connection', (socket) => {
    socket.emit('system_metrics', getSystemMetrics());

    socket.on('ping', () => {
      socket.emit('pong', { timestamp: Date.now() });
    });

    socket.on('disconnect', () => {
      // client disconnected
    });
  });

  // Emit system metrics periodically
  setInterval(() => {
    io.emit('system_metrics', getSystemMetrics());
  }, 3000);

  // Serve Vite in dev / static in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[WATSDOR GATEWAY] Running on http://0.0.0.0:${PORT}`);
    addLog('info', `Watsdor WhatsApp Gateway Server Started on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to boot Watsdor Server:', err);
});
