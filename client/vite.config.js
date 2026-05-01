import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    // Proxy: redirige /socket.io al servidor Node.js
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
