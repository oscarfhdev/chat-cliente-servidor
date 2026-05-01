/**
 * Helpers para la creación y manipulación del DOM.
 */

/**
 * Crea un elemento HTML con atributos y contenido opcionales.
 * @param {string} tag - Nombre del elemento HTML
 * @param {Object} attrs - Atributos a asignar al elemento
 * @param {...(string|Node)} children - Texto o nodos hijos
 * @returns {HTMLElement}
 */
export function createElement(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'className') {
      el.className = value;
    } else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      el.setAttribute(key, value);
    }
  }
  for (const child of children) {
    if (typeof child === 'string') {
      el.appendChild(document.createTextNode(child));
    } else if (child instanceof Node) {
      el.appendChild(child);
    }
  }
  return el;
}

/**
 * Formatea un timestamp en formato HH:MM.
 * @param {number} timestamp - Timestamp en milisegundos
 * @returns {string}
 */
export function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Genera un color de avatar determinista a partir del nombre de usuario.
 * @param {string} username
 * @returns {string} - Color CSS hsl()
 */
export function getUserColor(username) {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 65%, 50%)`;
}

/**
 * Devuelve las iniciales de un username (máximo 2 caracteres).
 * @param {string} username
 * @returns {string}
 */
export function getInitials(username) {
  return username.slice(0, 2).toUpperCase();
}

/**
 * Hace scroll suave al fondo de un contenedor.
 * @param {HTMLElement} container
 */
export function scrollToBottom(container) {
  container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
}
