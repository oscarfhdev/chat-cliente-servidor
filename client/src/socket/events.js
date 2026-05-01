// Constantes de nombres de eventos (espejo del server/src/socket/events.js)
// Mantenemos una copia en el cliente para no depender del servidor en build time

export const EVENTS = {
  // Cliente → Servidor
  JOIN_CHAT: 'join-chat',
  SEND_MESSAGE: 'send-message',
  USER_TYPING: 'user-typing',

  // Servidor → Cliente (uno solo)
  JOIN_CONFIRMED: 'join-confirmed',

  // Servidor → Todos (broadcast)
  USER_JOINED: 'user-joined',
  USER_LEFT: 'user-left',
  NEW_MESSAGE: 'new-message',
  TYPING_UPDATE: 'typing-update',
};
