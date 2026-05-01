// Importar estilos globales primero
import './styles/index.css';
import './styles/login.css';
import './styles/chat.css';
import './styles/components.css';

import { LoginScreen } from './components/LoginScreen.js';
import { ChatScreen } from './components/ChatScreen.js';

const app = document.getElementById('app');

/**
 * Renderiza la pantalla de login.
 * Al confirmar la unión al chat, transiciona a la pantalla de chat.
 */
function renderLogin() {
  const loginEl = LoginScreen((data) => {
    // Transición de login → chat con fade
    loginEl.style.opacity = '0';
    loginEl.style.transition = 'opacity 0.3s ease';
    setTimeout(() => {
      app.innerHTML = '';
      app.appendChild(ChatScreen(data));
    }, 300);
  });

  app.appendChild(loginEl);
}

renderLogin();
