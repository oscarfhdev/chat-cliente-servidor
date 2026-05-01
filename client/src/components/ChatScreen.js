import socket from '../socket/connection.js';
import { EVENTS } from '../socket/events.js';
import { MessageList } from './MessageList.js';
import { MessageInput } from './MessageInput.js';
import { UserList } from './UserList.js';
import { createElement } from '../utils/dom.js';

/**
 * Componente ChatScreen — Pantalla principal del chat.
 * Orquesta MessageList, MessageInput, UserList y los eventos de socket.
 *
 * @param {{ username: string, users: string[], messages: Array }} initialData
 * @returns {HTMLElement}
 */
export function ChatScreen({ username, users, messages }) {
  const screen = document.createElement('div');
  screen.className = 'chat-screen';
  screen.id = 'chat-screen';

  // ── Construir componentes hijos ──────────────────────────────────────────
  const { el: sidebar, updateUsers } = UserList(username);
  const { el: messageListEl, addMessage, addSystemMessage } = MessageList(username);
  const inputEl = MessageInput();

  // ── Header ───────────────────────────────────────────────────────────────
  const header = document.createElement('header');
  header.className = 'chat-header';
  header.innerHTML = `
    <div class="chat-header-brand">
      <div class="chat-header-icon">💬</div>
      <span class="chat-header-title">ChatApp</span>
    </div>
    <div class="chat-header-status" id="header-status">
      <span class="status-dot"></span>
      <span id="users-count">${users.length} conectado${users.length !== 1 ? 's' : ''}</span>
    </div>
  `;

  // ── Typing indicator ─────────────────────────────────────────────────────
  const typingIndicator = createElement('div', { className: 'typing-indicator', id: 'typing-indicator' });
  // Mapa de usuarios que están escribiendo actualmente
  const typingUsers = new Map();

  function updateTypingIndicator() {
    typingIndicator.innerHTML = '';
    const names = Array.from(typingUsers.keys());
    if (names.length === 0) return;

    const dotsEl = createElement('div', { className: 'typing-dots' },
      createElement('span', { className: 'typing-dot' }),
      createElement('span', { className: 'typing-dot' }),
      createElement('span', { className: 'typing-dot' })
    );

    let text;
    if (names.length === 1) {
      text = `${names[0]} está escribiendo`;
    } else if (names.length === 2) {
      text = `${names[0]} y ${names[1]} están escribiendo`;
    } else {
      text = `Varios usuarios están escribiendo`;
    }

    typingIndicator.appendChild(dotsEl);
    typingIndicator.appendChild(document.createTextNode(` ${text}...`));
  }

  // ── Actualizar contador de usuarios en el header ─────────────────────────
  function updateUserCount(count) {
    const countEl = screen.querySelector('#users-count');
    if (countEl) {
      countEl.textContent = `${count} conectado${count !== 1 ? 's' : ''}`;
    }
  }

  // ── Área principal de mensajes ───────────────────────────────────────────
  const chatMain = createElement('div', { className: 'chat-main' });
  chatMain.appendChild(messageListEl);
  chatMain.appendChild(typingIndicator);
  chatMain.appendChild(inputEl);

  // ── Cuerpo (sidebar + main) ──────────────────────────────────────────────
  const chatBody = createElement('div', { className: 'chat-body' });
  chatBody.appendChild(sidebar);
  chatBody.appendChild(chatMain);

  screen.appendChild(header);
  screen.appendChild(chatBody);

  // ── Inicializar con datos del servidor ───────────────────────────────────
  updateUsers(users);

  // Cargar historial de mensajes
  messages.forEach((msg) => addMessage(msg));

  // ── Registrar eventos de socket ──────────────────────────────────────────

  // Nuevo mensaje recibido
  socket.on(EVENTS.NEW_MESSAGE, (msg) => {
    addMessage(msg);
    // Si el mensaje es de alguien que estaba marcado como typing, lo quitamos
    if (typingUsers.has(msg.username)) {
      typingUsers.delete(msg.username);
      updateTypingIndicator();
    }
  });

  // Usuario nuevo se unió
  socket.on(EVENTS.USER_JOINED, ({ username: joinedUser, users: updatedUsers }) => {
    addSystemMessage(`${joinedUser} se ha unido al chat 👋`);
    updateUsers(updatedUsers);
    updateUserCount(updatedUsers.length);
  });

  // Usuario salió
  socket.on(EVENTS.USER_LEFT, ({ username: leftUser, users: updatedUsers }) => {
    addSystemMessage(`${leftUser} ha salido del chat`);
    updateUsers(updatedUsers);
    updateUserCount(updatedUsers.length);
    // Limpiar typing si estaba escribiendo
    typingUsers.delete(leftUser);
    updateTypingIndicator();
  });

  // Indicador de escritura
  socket.on(EVENTS.TYPING_UPDATE, ({ username: typingUser, isTyping }) => {
    if (isTyping) {
      typingUsers.set(typingUser, true);
    } else {
      typingUsers.delete(typingUser);
    }
    updateTypingIndicator();
  });

  return screen;
}
