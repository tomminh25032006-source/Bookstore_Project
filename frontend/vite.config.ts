import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // Gọi /api/... ở dev sẽ được chuyển sang Spring Boot, không cần cấu hình CORS.
    // Backend chạy cổng khác 8080 thì đặt biến môi trường API_TARGET, VD: http://localhost:8081
    proxy: {
      '/api': process.env.API_TARGET ?? 'http://localhost:8080',
    },
  },
});
