import { createElement, formatTime, scrollToBottom } from '../utils/dom.js';

/**
 * Componente MessageList — Lista de burbujas de mensajes.
 *
 * @param {string} myUsername - Username del cliente actual (para diferenciar mensajes propios)
 * @returns {{ el: HTMLElement, addMessage: Function, addSystemMessage: Function }}
 */
export function MessageList(myUsername) {
  const container = document.createElement('div');
  container.className = 'messages-area';
  container.id = 'messages-area';

  // Estado local: array de mensajes para persistencia en el cliente
  const localMessages = [];

  // Rastrea la fecha del último mensaje para insertar separadores de fecha
  let lastMessageDate = null;

  // Mostrar estado vacío inicial
  const emptyState = createElement('div', { className: 'messages-empty' },
    createElement('div', { className: 'messages-empty-icon' }, '💬'),
    createElement('p', { className: 'messages-empty-text' }, '¡El chat está listo!'),
    createElement('p', { className: 'messages-empty-sub' }, 'Sé el primero en escribir algo.')
  );
  container.appendChild(emptyState);

  /**
   * Comprueba si el usuario está cerca del fondo del scroll (umbral: 80px).
   * Si está leyendo mensajes anteriores, no se fuerza el scroll automático.
   * @returns {boolean}
   */
  function isNearBottom() {
    const threshold = 80;
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
  }

  /**
   * Formatea un timestamp como fecha legible ("Hoy", "Ayer", o fecha completa).
   * @param {number} timestamp
   * @returns {string}
   */
  function formatDateLabel(timestamp) {
    const msgDate = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const sameDay = (a, b) =>
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();

    if (sameDay(msgDate, today)) return 'Hoy';
    if (sameDay(msgDate, yesterday)) return 'Ayer';
    return msgDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  /**
   * Añade un mensaje al DOM y al array local.
   * @param {{ id: string, username: string, text: string, timestamp: number }} msg
   */
  function addMessage(msg) {
    // Eliminar empty state si existe
    if (container.contains(emptyState)) {
      container.removeChild(emptyState);
    }

    const shouldScroll = isNearBottom();
    localMessages.push(msg);

    // Insertar separador de fecha si el mensaje es de un día diferente
    const msgDate = new Date(msg.timestamp).toDateString();
    if (msgDate !== lastMessageDate) {
      lastMessageDate = msgDate;
      const separator = createElement('div', { className: 'date-separator' },
        createElement('span', { className: 'date-separator-text' }, formatDateLabel(msg.timestamp))
      );
      container.appendChild(separator);
    }
    const isOwn = msg.username === myUsername;

    // Agrupar mensajes consecutivos del mismo usuario (menos de 1 min de diferencia)
    const prevMsg = localMessages[localMessages.length - 2];
    const isGrouped = prevMsg && prevMsg.username === msg.username &&
      (msg.timestamp - prevMsg.timestamp) < 60000;

    const wrapper = createElement('div', {
      className: `message-wrapper ${isOwn ? 'own' : 'other'}${isGrouped ? ' grouped' : ''}`,
      'data-msg-id': msg.id,
    });

    // Nombre del usuario (solo para mensajes ajenos y no agrupados)
    if (!isOwn && !isGrouped) {
      const nameEl = createElement('span', { className: 'message-username' }, msg.username);
      wrapper.appendChild(nameEl);
    }

    // Burbuja con tooltip del timestamp completo
    const bubble = createElement('div', {
      className: 'message-bubble',
      title: new Date(msg.timestamp).toLocaleString('es-ES'),
    }, msg.text);
    wrapper.appendChild(bubble);

    // Timestamp
    const meta = createElement('div', { className: 'message-meta' },
      createElement('span', { className: 'message-time' }, formatTime(msg.timestamp))
    );
    wrapper.appendChild(meta);

    container.appendChild(wrapper);
    if (shouldScroll) scrollToBottom(container);
  }

  /**
   * Añade un mensaje de sistema (entrada/salida de usuario).
   * @param {string} text
   */
  function addSystemMessage(text) {
    // Eliminar empty state si existe
    if (container.contains(emptyState)) {
      container.removeChild(emptyState);
    }

    const sysMsg = createElement('div', { className: 'system-message' }, text);
    container.appendChild(sysMsg);
    scrollToBottom(container);
  }

  return { el: container, addMessage, addSystemMessage };
}
