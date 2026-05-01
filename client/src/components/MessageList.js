import { createElement, formatTime, scrollToBottom, getUserColor, getInitials } from '../utils/dom.js';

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

  // Mostrar estado vacío inicial
  const emptyState = createElement('div', { className: 'messages-empty' },
    createElement('div', { className: 'messages-empty-icon' }, '💬'),
    createElement('p', { className: 'messages-empty-text' }, '¡El chat está listo!'),
    createElement('p', { className: 'messages-empty-sub' }, 'Sé el primero en escribir algo.')
  );
  container.appendChild(emptyState);

  /**
   * Añade un mensaje al DOM y al array local.
   * @param {{ id: string, username: string, text: string, timestamp: number }} msg
   */
  function addMessage(msg) {
    // Eliminar empty state si existe
    if (container.contains(emptyState)) {
      container.removeChild(emptyState);
    }

    localMessages.push(msg);
    const isOwn = msg.username === myUsername;

    const wrapper = createElement('div', {
      className: `message-wrapper ${isOwn ? 'own' : 'other'}`,
      'data-msg-id': msg.id,
    });

    // Nombre del usuario (solo para mensajes ajenos)
    if (!isOwn) {
      const nameEl = createElement('span', { className: 'message-username' }, msg.username);
      wrapper.appendChild(nameEl);
    }

    // Burbuja
    const bubble = createElement('div', { className: 'message-bubble' }, msg.text);
    wrapper.appendChild(bubble);

    // Timestamp
    const meta = createElement('div', { className: 'message-meta' },
      createElement('span', { className: 'message-time' }, formatTime(msg.timestamp))
    );
    wrapper.appendChild(meta);

    container.appendChild(wrapper);
    scrollToBottom(container);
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
