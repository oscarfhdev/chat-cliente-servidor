require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { registerHandlers } = require('./socket/handlers');

const PORT = process.env.PORT || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// ── Configuración de Express y HTTP server ──────────────────────────────────
const app = express();
const httpServer = http.createServer(app);

// Ruta de health check (útil para verificar que el servidor está vivo)
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Configuración de Socket.io ───────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

// Registrar los handlers de cada cliente que se conecte
io.on('connection', (socket) => {
  registerHandlers(socket, io);
});

// ── Arranque del servidor ────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`\n🚀 Servidor escuchando en http://localhost:${PORT}`);
  console.log(`   CORS permitido desde: ${CORS_ORIGIN}`);
  console.log(`   Health check: http://localhost:${PORT}/health\n`);
});
