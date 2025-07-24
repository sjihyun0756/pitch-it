import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  css: {
    postcss: './postcss.config.js', // 👈 명시적 경로 지정
  },
  server: {
    watch: {
      usePolling: true, // 👈 파일 변경 감지 강화
    },
  },
});
