import socket from '../socket/connection.js';
import { EVENTS } from '../socket/events.js';

/**
 * Componente LoginScreen — Pantalla de identificación de usuario.
 * Renderiza el formulario de login y emite el evento join-chat al servidor.
 *
 * @param {Function} onJoined - Callback que recibe { username, users, messages }
 * @returns {HTMLElement}
 */
export function LoginScreen(onJoined) {
  const screen = document.createElement('div');
  screen.className = 'login-screen';
  screen.id = 'login-screen';

  screen.innerHTML = `
    <div class="login-card">
      <div class="login-logo">
        <div class="login-logo-icon">💬</div>
        <div class="login-logo-text">
          <span class="login-logo-title">ChatApp</span>
          <span class="login-logo-subtitle">Mensajería en tiempo real</span>
        </div>
      </div>

      <h1 class="login-heading">¡Bienvenido!</h1>
      <p class="login-subheading">Elige un nombre para unirte al chat.</p>

      <form class="login-form" id="login-form" novalidate>
        <div>
          <label class="login-label" for="username-input">Tu nombre</label>
          <input
            id="username-input"
            class="login-input"
            type="text"
            placeholder="Ej: Oscar, María, Juan..."
            maxlength="20"
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
          />
          <p class="login-error" id="login-error">Por favor, introduce un nombre válido.</p>
        </div>
        <button class="login-btn" id="login-btn" type="submit">
          Entrar al chat →
        </button>
      </form>
    </div>
  `;

  const form = screen.querySelector('#login-form');
  const input = screen.querySelector('#username-input');
  const errorEl = screen.querySelector('#login-error');
  const btn = screen.querySelector('#login-btn');

  // Validar y enviar al hacer submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = input.value.trim();

    // Validación del lado del cliente
    if (!username || username.length < 2) {
      input.classList.add('error');
      errorEl.textContent = 'El nombre debe tener al menos 2 caracteres.';
      errorEl.classList.add('visible');
      input.focus();
      return;
    }

    // Limpiar estado de error
    input.classList.remove('error');
    errorEl.classList.remove('visible');
    btn.disabled = true;
    btn.textContent = 'Conectando...';

    // Conectar el socket y enviar join-chat
    socket.connect();
    socket.emit(EVENTS.JOIN_CHAT, { username });
  });

  // Limpiar error al escribir
  input.addEventListener('input', () => {
    input.classList.remove('error');
    errorEl.classList.remove('visible');
  });

  // Escuchar confirmación del servidor
  socket.on(EVENTS.JOIN_CONFIRMED, (data) => {
    onJoined(data);
  });

  // Enfocar el input automáticamente
  setTimeout(() => input.focus(), 100);

  return screen;
}
