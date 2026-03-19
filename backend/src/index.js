import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { setupWSConnection } from './yjs-server.js';
import documentsRouter from './routes/documents.js';
import usersRouter from './routes/users.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
const clientUrl = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');
app.use(cors({
  origin: [clientUrl, 'http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// REST API routes
app.use('/api/documents', documentsRouter);
app.use('/api/users', usersRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Create HTTP server (shared with WebSocket)
const server = createServer(app);

// WebSocket server for Yjs real-time collaboration
// Use noServer mode so we can manually accept connections on any /yjs/* path
const wss = new WebSocketServer({ noServer: true });

wss.on('connection', (ws, req) => {
  console.log('[WS] New connection from', req.socket.remoteAddress, req.url);
  setupWSConnection(ws, req);
});

// Accept WebSocket upgrades on any path starting with /yjs
server.on('upgrade', (req, socket, head) => {
  if (req.url.startsWith('/yjs')) {
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  } else {
    socket.destroy();
  }
});

server.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  console.log(`✅ WebSocket (Yjs) on ws://localhost:${PORT}/yjs`);
});
