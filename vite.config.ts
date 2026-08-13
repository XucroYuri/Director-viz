import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => ({
      server: {
        // 默认 3000；被占用时自动顺延，或尊重环境变量 PORT
        port: Number(process.env.PORT) || 3000,
        host: '0.0.0.0',
        strictPort: false,
        proxy: {
          // 前端所有 /api/* 打到后端代理（持 GEMINI_API_KEY）。
          // 本地默认 localhost:3001；Docker 内经 compose 服务名 backend 可达。
          '/api': {
            target: process.env.VITE_BACKEND_TARGET || 'http://localhost:3001',
            changeOrigin: true,
          },
        },
      },
      plugins: [react()],
      build: {
        sourcemap: false,
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    }));
