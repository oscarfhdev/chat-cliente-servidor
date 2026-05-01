import { io } from 'socket.io-client';

// Conectar al servidor a través del proxy de Vite (vite.config.js)
// En producción se usaría la URL real del servidor
const socket = io({
  autoConnect: false, // La conexión se inicia manualmente desde main.js
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

export default socket;
