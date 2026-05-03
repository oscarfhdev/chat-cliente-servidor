# ChatApp — Mensajería Multicliente en Tiempo Real

Proyecto de **Programación de Servicios y Procesos (2ºDAM)** que simula el funcionamiento de plataformas como WhatsApp o Discord mediante Sockets y arquitectura Cliente-Servidor centralizada.

## 🏗️ Stack Tecnológico

| Capa | Tecnología | Justificación |
|---|---|---|
| **Backend** | Node.js + Express + Socket.io | El Event Loop de Node.js gestiona múltiples conexiones concurrentes sin bloqueo. Socket.io abstrae WebSockets con fallbacks automáticos y API bidireccional nativa. |
| **Frontend** | Vite + Vanilla JS | HMR (Hot Module Replacement) para desarrollo ágil. Gestión moderna de módulos ESM sin framework innecesario. |
| **Protocolo** | WebSocket sobre TCP | Comunicación full-duplex de baja latencia. Socket.io añade rooms, namespaces y reconexión automática. |

## 📁 Estructura del Proyecto

```
chat-cliente-servidor/
├── server/                   # Backend Node.js
│   ├── src/
│   │   ├── index.js          # Entry point: Express + Socket.io
│   │   ├── socket/
│   │   │   ├── events.js     # Constantes de nombres de eventos
│   │   │   └── handlers.js   # Lógica de todos los eventos socket
│   │   └── store/
│   │       └── messageStore.js  # Almacén en memoria de mensajes
│   └── package.json
│
└── client/                   # Frontend Vite + Vanilla JS
    ├── src/
    │   ├── main.js           # Entry point de la app
    │   ├── components/       # Componentes UI
    │   │   ├── LoginScreen.js
    │   │   ├── ChatScreen.js
    │   │   ├── MessageList.js
    │   │   ├── MessageInput.js
    │   │   └── UserList.js
    │   ├── socket/           # Módulos de conexión y eventos
    │   ├── utils/            # Helpers DOM
    │   └── styles/           # CSS modular (index, login, chat, components)
    ├── index.html
    └── package.json
```

## 🚀 Instalación y Uso

### Prerrequisitos
- Node.js v18+
- npm v9+

### 1. Instalar dependencias

```bash
# Backend
cd server && npm install

# Frontend
cd client && npm install
```

### 2. Iniciar el servidor

```bash
cd server
npm run dev
# Servidor escuchando en http://localhost:3000
```

### 3. Iniciar el cliente (nueva terminal)

```bash
cd client
npm run dev
# Cliente en http://localhost:5173
```

### 4. Probar con múltiples clientes

Abre **varias pestañas** en `http://localhost:5173`, introduce un nombre diferente en cada una y ¡empieza a chatear!

## 📡 Protocolo de Eventos Socket.io

| Evento | Dirección | Payload | Descripción |
|---|---|---|---|
| `join-chat` | C → S | `{ username }` | Cliente se une al chat |
| `join-confirmed` | S → C | `{ username, users, messages }` | Confirmación + estado actual |
| `join-error` | S → C | `{ message }` | Rechazo (p. ej. nombre duplicado) |
| `user-joined` | S → Todos | `{ username, users }` | Nuevo usuario conectado |
| `user-left` | S → Todos | `{ username, users }` | Usuario desconectado |
| `send-message` | C → S | `{ text }` | Envío de mensaje |
| `new-message` | S → Todos | `{ id, username, text, timestamp }` | Distribución del mensaje |
| `user-typing` | C → S | `{ isTyping }` | Estado de escritura |
| `typing-update` | S → Todos | `{ username, isTyping }` | Retransmisión del typing |

## ✨ Funcionalidades

### Requisitos mínimos
- ✅ Conexión simultánea de múltiples clientes
- ✅ Identificación de usuarios (username al conectar)
- ✅ Envío y recepción de mensajes en tiempo real
- ✅ Persistencia simulada de mensajes en el cliente (array en memoria)

### Objetivos de creatividad (nota extra)
- ✅ Indicador "X está escribiendo..." con animación de puntos
- ✅ Lista de usuarios conectados en tiempo real (sidebar)
- ✅ Diferenciación visual: mensajes propios (derecha, morado) vs. ajenos (izquierda, oscuro)

### Extras implementados
- ✅ Validación de nombre duplicado en servidor
- ✅ Avatares generados automáticamente con color determinista por username
- ✅ Separadores de fecha entre mensajes
- ✅ Agrupación visual de mensajes consecutivos del mismo usuario
- ✅ Scroll inteligente (no interrumpe si el usuario está leyendo mensajes anteriores)
- ✅ Timeout de seguridad en servidor para el typing indicator (5s)
- ✅ Diseño responsive (móvil y escritorio)
- ✅ Modo oscuro premium con glassmorphism

## 🌿 Estrategia Git

| Rama | Funcionalidad |
|---|---|
| `feat/setup` | Scaffold inicial de server y client |
| `feat/auth` | Pantalla de login, validación, evento join-chat |
| `feat/chat-logic` | Mensajería, diferenciación visual, persistencia |
| `feat/extras` | Typing indicator, lista de usuarios, polish visual |
| `main` | Rama estable (solo merges de feature branches) |
