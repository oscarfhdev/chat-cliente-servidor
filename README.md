# 💬 ChatApp — Sockets (Estilo WhatsApp / Discord)

![Login Screen](./docs/screenshots/login.png)

![Chat Interface](./docs/screenshots/chat_interface.png)

## 📋 Descripción del Proyecto

Aplicación de mensajería en tiempo real desarrollada para la **Práctica 2 de Programación de Servicios y Procesos (2ºDAM)**. Simula el comportamiento central de plataformas como WhatsApp o Discord mediante una arquitectura Cliente-Servidor centralizada basada en WebSockets.

---

## 🛠️ Justificación de Decisiones Técnicas

Para cumplir con el requisito de justificación de la solución informática, se ha optado por el siguiente stack:

| Componente | Tecnología | Justificación Técnica |
| :--- | :--- | :--- |
| **Backend** | **Node.js** + **Express** | Node.js utiliza un modelo *Event-Driven* y *Single-Threaded* (Event Loop) que es extremadamente eficiente para manejar miles de conexiones I/O concurrentes (como los sockets) sin el sobrecoste de crear hilos de ejecución para cada cliente. |
| **Protocolo** | **Socket.io** | Abstracción de WebSockets. Se eligió frente a sockets TCP puros (net) o WebSockets nativos porque provee mecanismos vitales de fábrica: *broadcasting* nativo, reconexión automática en caso de caída de red, soporte para salas/namespaces y *fallback* a HTTP Long-Polling si el proxy de red bloquea WebSockets. |
| **Frontend** | **Vite** + **Vanilla JS** | Vite proporciona un entorno de desarrollo con *Hot Module Replacement* (HMR) casi instantáneo. Se optó por Vanilla JS (sin frameworks pesados como React/Angular) para mantener la ligereza del cliente, gestionando el DOM directamente apoyándonos en CSS moderno. |

---

## 📁 Estructura del Proyecto

El proyecto está dividido en dos aplicaciones independientes para simular un entorno real:

```text
chat-cliente-servidor/
├── server/                   # Backend Node.js
│   ├── src/
│   │   ├── index.js          # Entry point: Express HTTP + Socket.io Server
│   │   ├── socket/
│   │   │   ├── events.js     # Diccionario de constantes de eventos compartidos
│   │   │   └── handlers.js   # Lógica central (validaciones, broadcast, timeouts)
│   │   └── store/
│   │       └── messageStore.js  # Base de datos en memoria para el historial
│   └── package.json
│
└── client/                   # Frontend Vite
    ├── src/
    │   ├── main.js           # Entry point y orquestador de UI
    │   ├── components/       # Componentes modulares (Login, Chat, Input, Users)
    │   ├── socket/           # Instancia cliente de Socket.io
    │   ├── styles/           # CSS Modular, variables y animaciones
    │   └── utils/            # Utilidades DOM y generación de colores/fechas
    └── vite.config.js        # Configuración de proxy inverso a /socket.io
```

---

## 📡 Protocolo de Eventos (Socket.io)

El núcleo de la comunicación se basa en los siguientes eventos personalizados, implementados sobre WebSockets:

| Evento | Dirección | Payload (JSON) | Funcionalidad |
| :--- | :--- | :--- | :--- |
| `join-chat` | Cliente → Servidor | `{ username }` | Solicitud de entrada al chat con nombre. |
| `join-confirmed` | Servidor → Cliente | `{ username, users, messages }` | Confirmación de entrada + Historial + Lista. |
| `join-error` | Servidor → Cliente | `{ message }` | Rechazo de conexión (ej. nombre duplicado). |
| `user-joined` | Servidor → Todos | `{ username, users }` | Broadcast notificando nueva conexión. |
| `user-left` | Servidor → Todos | `{ username, users }` | Broadcast notificando desconexión (cierre). |
| `send-message` | Cliente → Servidor | `{ text }` | Emisión de un nuevo mensaje por un cliente. |
| `new-message` | Servidor → Todos | `{ id, username, text, timestamp }` | Reparto del mensaje a todos los clientes. |
| `user-typing` | Cliente → Servidor | `{ isTyping }` | Cliente informa su estado de escritura. |
| `typing-update` | Servidor → Todos | `{ username, isTyping }` | Retransmisión del estado para mostrar animaciones. |

---

## ✨ Funcionalidades Implementadas

### Requisitos Mínimos Obligatorios Cumplidos
- ✅ **Conexión Multicliente:** El servidor maneja de forma asíncrona múltiples conexiones simultáneas gracias al Event Loop de Node.js.
- ✅ **Identificación de Usuario:** Sistema de *login* inicial. El servidor valida que el nombre no esté duplicado en la red antes de permitir el acceso (`join-error`).
- ✅ **Mensajería en Tiempo Real:** Envío y recepción instantánea bidireccional mediante el evento `send-message` y el broadcast `new-message`.

### 🚀 Creatividad y Extras (Valor Añadido)
Para aportar un nivel profesional a la práctica, se han implementado las siguientes mejoras:
1. **Indicador de Escritura en Tiempo Real:** ("*X está escribiendo...*") con un sistema de *debounce* en el cliente y un timeout de seguridad (5s) en el servidor para evitar estados fantasma si un cliente se desconecta abruptamente.
2. **Panel de Usuarios Conectados:** Sidebar lateral que se actualiza en vivo al detectar eventos `user-joined` y `user-left`.
3. **Persistencia Simulada y Agrupación Visual:** El servidor guarda en memoria los últimos 100 mensajes para enviarlos a los nuevos usuarios. En el frontend, los mensajes consecutivos del mismo usuario (en menos de 1 min) se agrupan visualmente, y se añaden separadores de fecha automáticos.
4. **Diseño "Premium" y Responsive:** Interfaz modo oscuro estilo Discord con *glassmorphism* y animaciones CSS (burbujas, notificaciones). Adaptable a dispositivos móviles.

---

## 🏗️ Arquitectura Cliente-Servidor

La aplicación sigue un modelo centralizado estricto donde el Servidor Node.js actúa como *Broker* de mensajes. Los clientes nunca se comunican directamente entre sí (No es P2P).

```mermaid
graph LR
    subgraph Frontend["Frontend (Vite + Vanilla JS)"]
        C1["Cliente A"]
        C2["Cliente B"]
        C3["Cliente N"]
    end

    subgraph Backend["Backend (Node.js)"]
        S1["Express HTTP Server"]
        S2["Socket.io Server"]
        H["Event Handlers"]
        M[("Message Store")]
        
        S1 --> S2
        S2 <--> H
        H <--> M
    end

    C1 <-->|"WebSocket"| S2
    C2 <-->|"WebSocket"| S2
    C3 <-->|"WebSocket"| S2

    classDef client fill:#6c5ce7,stroke:#fff,stroke-width:2px,color:#fff;
    classDef server fill:#2d3436,stroke:#fff,stroke-width:2px,color:#fff;
    classDef db fill:#00b894,stroke:#fff,stroke-width:2px,color:#fff;

    class C1,C2,C3 client;
    class S1,S2,H server;
    class M db;
```

### Flujo de Mensaje (Diagrama de Secuencia)

```mermaid
sequenceDiagram
    actor A as Cliente A
    participant S as Servidor Node.js
    actor B as Cliente B
    
    A->>S: emite send-message
    Note over S: Valida texto y limpia strings
    Note over S: Genera ID unico y Timestamp
    Note over S: Guarda en Message Store
    S-->>A: io.emit new-message
    S-->>B: io.emit new-message
    
    Note over A,B: El frontend compara msg.username con el nombre propio para renderizar
```

---

## 🌿 Trabajo en Equipo y Estrategia Git

Se ha seguido un flujo de trabajo profesional simulando un entorno de equipo mediante ramas por funcionalidad (*Feature Branch Workflow*):

- `main`: Rama de producción/entregable.
- `feat/setup`: Configuración inicial y andamiaje del proyecto.
- `feat/auth`: Lógica de identificación e inicio de sesión.
- `feat/chat-logic`: Core de la mensajería y renderizado del chat.
- `feat/extras`: Interfaz mejorada, avatares, typing indicator y responsive design.

---

## 🚀 Instalación y Despliegue Local

### Requisitos previos
- Node.js (v18 o superior) recomendado.

### Pasos
1. Clona el repositorio e instala las dependencias de ambas capas:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. Arranca el servidor (en una terminal):
   ```bash
   cd server
   npm run dev
   # El servidor escuchará en http://localhost:3000
   ```
3. Arranca el cliente (en otra terminal):
   ```bash
   cd client
   npm run dev
   # Accede desde el navegador a la URL indicada (usualmente http://localhost:5173)
   ```
4. Abre varias ventanas del navegador para simular los distintos clientes.
