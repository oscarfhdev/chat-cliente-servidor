import socket from '../socket/connection.js';
import { EVENTS } from '../socket/events.js';

/**
 * Componente MessageInput — Área de input de texto + botón de envío.
 * Emite send-message y user-typing al servidor.
 *
 * @returns {HTMLElement}
 */
export function MessageInput() {
  const area = document.createElement('div');
  area.id = 'chat-input-area';
  area.className = 'chat-input-area';

  area.innerHTML = `
    <div class="chat-input-wrapper">
      <textarea
        id="chat-input"
        class="chat-input"
        placeholder="Escribe un mensaje..."
        rows="1"
        maxlength="1000"
        autocomplete="off"
        spellcheck="true"
      ></textarea>
      <button id="send-btn" class="send-btn" disabled title="Enviar mensaje">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
        </svg>
      </button>
    </div>
  `;

  const input = area.querySelector('#chat-input');
  const sendBtn = area.querySelector('#send-btn');

  // Control del debounce para el typing indicator
  let typingTimeout = null;
  let isTyping = false;

  function setTyping(state) {
    if (isTyping === state) return;
    isTyping = state;
    socket.emit(EVENTS.USER_TYPING, { isTyping: state });
  }

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    socket.emit(EVENTS.SEND_MESSAGE, { text });
    input.value = '';
    sendBtn.disabled = true;

    // Parar el typing indicator inmediatamente al enviar
    clearTimeout(typingTimeout);
    setTyping(false);

    // Auto-resize al vaciar
    input.style.height = 'auto';
    input.focus();
  }

  // Habilitar/deshabilitar botón según contenido
  input.addEventListener('input', () => {
    const hasText = input.value.trim().length > 0;
    sendBtn.disabled = !hasText;

    // Auto-resize del textarea
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;

    // Typing indicator con debounce
    if (hasText) {
      setTyping(true);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => setTyping(false), 2000);
    } else {
      clearTimeout(typingTimeout);
      setTyping(false);
    }
  });

  // Enviar con Enter (Shift+Enter = nueva línea)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!sendBtn.disabled) {
        sendMessage();
      }
    }
  });

  sendBtn.addEventListener('click', sendMessage);

  // Parar el typing al perder el foco
  input.addEventListener('blur', () => {
    clearTimeout(typingTimeout);
    setTyping(false);
  });

  return area;
}
