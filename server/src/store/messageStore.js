// Almacén de mensajes en memoria
// Guarda los últimos MAX_MESSAGES mensajes para enviarlos a nuevos clientes

const MAX = parseInt(process.env.MAX_MESSAGES) || 100;

const messages = [];

/**
 * Añade un mensaje al almacén. Si se supera el límite, elimina el más antiguo.
 * @param {Object} message - { id, username, text, timestamp }
 */
function addMessage(message) {
  messages.push(message);
  if (messages.length > MAX) {
    messages.shift();
  }
}

/**
 * Devuelve una copia del historial de mensajes.
 * @returns {Array}
 */
function getMessages() {
  return [...messages];
}

module.exports = { addMessage, getMessages };
