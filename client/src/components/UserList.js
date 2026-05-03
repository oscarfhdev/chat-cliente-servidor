import { createElement, getUserColor, getInitials } from '../utils/dom.js';

/**
 * Componente UserList — Sidebar con la lista de usuarios conectados.
 *
 * @param {string} myUsername - Username propio (para marcar con badge "Tú")
 * @returns {{ el: HTMLElement, updateUsers: Function }}
 */
export function UserList(myUsername) {
  const sidebar = document.createElement('div');
  sidebar.className = 'chat-sidebar';
  sidebar.id = 'chat-sidebar';

  const header = createElement('div', { className: 'sidebar-header' }, '— En línea');
  const list = createElement('div', { className: 'sidebar-users', id: 'users-list' });

  sidebar.appendChild(header);
  sidebar.appendChild(list);

  /**
   * Re-renderiza la lista completa de usuarios.
   * @param {string[]} users - Array de usernames conectados
   */
  function updateUsers(users) {
    list.innerHTML = '';

    // Ordenar: el usuario propio siempre primero, resto por orden alfabético
    const sorted = [...users].sort((a, b) => {
      if (a === myUsername) return -1;
      if (b === myUsername) return 1;
      return a.localeCompare(b);
    });

    sorted.forEach((username, index) => {
      const isMe = username === myUsername;
      const color = getUserColor(username);
      const initials = getInitials(username);

      const item = createElement('div', {
        className: 'user-item',
        style: `animation-delay: ${index * 40}ms`,
      });

      const avatar = createElement('div', {
        className: `user-avatar${isMe ? ' me' : ''}`,
        style: `background: ${color}`,
      }, initials);

      const nameWrapper = createElement('div', { style: 'display:flex;align-items:center;gap:4px;min-width:0' });
      const nameEl = createElement('span', { className: 'user-name' }, username);
      nameWrapper.appendChild(nameEl);

      if (isMe) {
        const badge = createElement('span', { className: 'user-name-badge' }, 'Tú');
        nameWrapper.appendChild(badge);
      }

      item.appendChild(avatar);
      item.appendChild(nameWrapper);
      list.appendChild(item);
    });

    // Actualizar contador con animación de escala
    header.textContent = `— En línea (${users.length})`;
    header.style.transition = 'transform 0.15s ease';
    header.style.transform = 'scale(1.05)';
    setTimeout(() => { header.style.transform = 'scale(1)'; }, 150);
  }

  return { el: sidebar, updateUsers };
}
