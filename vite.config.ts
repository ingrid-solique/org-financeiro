import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { nexoTheme } from './vite/nexoTheme';

export default defineConfig(({ mode }) => {
  // API_PROXY_TARGET permite apontar o front para outra API (ex.: um banco de teste).
  const env = loadEnv(mode, '.', '');
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost:8080';

  return {
    plugins: [react(), nexoTheme()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
