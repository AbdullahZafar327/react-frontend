import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/menu': 'https://react-backend-28e3.onrender.com',
      '/pizzas': 'https://react-backend-28e3.onrender.com',
      '/order': 'https://react-backend-28e3.onrender.com',
      '/reservations': 'https://react-backend-28e3.onrender.com',
      '/health': 'https://react-backend-28e3.onrender.com',
    },
  },
})
