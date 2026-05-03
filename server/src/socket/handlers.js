const EVENTS = require('./events');
const { addMessage, getMessages } = require('../store/messageStore');

// Map de socketId → username para todos los clientes conectados
const connectedUsers = new Map();

// Map de socketId → timeout para limpiar el typing indicator automáticamente
// Seguridad: si el cliente no envía isTyping=false (ej: crash), el server lo limpia
const typingTimers = new Map();

/**
 * Genera un ID único para cada mensaje.
 * @returns {string}
 */
function generateMessageId() {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Devuelve un array con los usernames de todos los usuarios conectados.
 * @returns {string[]}
 */
function getUserList() {
  return Array.from(connectedUsers.values());
}

/**
 * Registra todos los event listeners para un socket concreto.
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 */
function registerHandlers(socket, io) {
  console.log(`[Socket] Nueva conexión: ${socket.id}`);

  // ── join-chat ────────────────────────────────────────────────────────────
  // El cliente envía su username al conectar
  socket.on(EVENTS.JOIN_CHAT, ({ username }) => {
    if (!username || typeof username !== 'string') return;

    const cleanUsername = username.trim().slice(0, 20);

    // Verificar si el username ya está en uso
    const alreadyTaken = Array.from(connectedUsers.values())
      .some((u) => u.toLowerCase() === cleanUsername.toLowerCase());

    if (alreadyTaken) {
      socket.emit('join-error', { message: 'Ese nombre ya está en uso. Elige otro.' });
      return;
    }

    connectedUsers.set(socket.id, cleanUsername);

    console.log(`[join-chat] "${cleanUsername}" se unió (${socket.id})`);

    // Confirmar al cliente que se unió correctamente + estado actual
    socket.emit(EVENTS.JOIN_CONFIRMED, {
      username: cleanUsername,
      users: getUserList(),
      messages: getMessages(),
    });

    // Notificar a los demás que llegó alguien nuevo
    socket.broadcast.emit(EVENTS.USER_JOINED, {
      username: cleanUsername,
      users: getUserList(),
    });
  });

  // ── send-message ─────────────────────────────────────────────────────────
  // El cliente envía un mensaje de texto
  socket.on(EVENTS.SEND_MESSAGE, ({ text }) => {
    const username = connectedUsers.get(socket.id);
    if (!username || !text || typeof text !== 'string') return;

    const cleanText = text.trim().slice(0, 1000);
    if (!cleanText) return;

    const message = {
      id: generateMessageId(),
      username,
      text: cleanText,
      timestamp: Date.now(),
    };

    addMessage(message);
    console.log(`[send-message] ${username}: "${cleanText}"`);

    // Emitir a todos los clientes (incluido el emisor)
    io.emit(EVENTS.NEW_MESSAGE, message);
  });

  // ── user-typing ───────────────────────────────────────────────────────────
  // El cliente informa si está escribiendo o no
  socket.on(EVENTS.USER_TYPING, ({ isTyping }) => {
    const username = connectedUsers.get(socket.id);
    if (!username) return;

    // Retransmitir a todos EXCEPTO al emisor
    socket.broadcast.emit(EVENTS.TYPING_UPDATE, { username, isTyping });

    // Limpiar timer previo si existe
    if (typingTimers.has(socket.id)) {
      clearTimeout(typingTimers.get(socket.id));
      typingTimers.delete(socket.id);
    }

    // Si está escribiendo, establecer timer de seguridad de 5 segundos
    if (isTyping) {
      const timer = setTimeout(() => {
        socket.broadcast.emit(EVENTS.TYPING_UPDATE, { username, isTyping: false });
        typingTimers.delete(socket.id);
      }, 5000);
      typingTimers.set(socket.id, timer);
    }
  });

  // ── disconnect ────────────────────────────────────────────────────────────
  // Desconexión automática detectada por Socket.io
  socket.on('disconnect', () => {
    const username = connectedUsers.get(socket.id);
    if (!username) return;

    connectedUsers.delete(socket.id);
    console.log(`[disconnect] "${username}" salió (${socket.id})`);

    // Notificar a todos los demás
    io.emit(EVENTS.USER_LEFT, {
      username,
      users: getUserList(),
    });
  });
}

module.exports = { registerHandlers };
