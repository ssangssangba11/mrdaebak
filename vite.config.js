import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: process.env.PORT || 4173, // Render가 주는 포트 사용
    allowedHosts: [
      'mrdaebak.onrender.com',
      'localhost'
    ]
  },
  preview: {
    host: '0.0.0.0',
    port: process.env.PORT || 4173,
    allowedHosts: [
      'mrdaebak.onrender.com',
      'localhost'
    ]
  }
})
