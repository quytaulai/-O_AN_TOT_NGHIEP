import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Cho phép kết nối từ điện thoại trong mạng Wifi
    port: 5173       // Đảm bảo port vẫn là 5173
  }
})