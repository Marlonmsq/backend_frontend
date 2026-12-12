import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  // Recharts y sus dependencias (d3) pesan ~600 kB; para un dashboard de una sola página es aceptable.
  build: { chunkSizeWarningLimit: 900 },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    env: { VITE_API_URL: 'http://api.test/api/v1' },
  },
})
