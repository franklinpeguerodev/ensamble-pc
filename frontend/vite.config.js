import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const backend = fileURLToPath(new URL('../backend/', import.meta.url))
const frontend = fileURLToPath(new URL('./', import.meta.url))

export default defineConfig(({ mode }) => {
  const { PORT = '3000' } = loadEnv(mode, backend, 'PORT')
  const { FRONTEND_PORT = '5173' } = loadEnv(mode, frontend, 'FRONTEND_PORT')
  const port = Number(FRONTEND_PORT)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Revisa FRONTEND_PORT en frontend/.env. Debe ser un número entre 1 y 65535.')
  }
  return {
    plugins: [react()],
    server: {
      port,
      strictPort: true,
      proxy: Object.fromEntries(['/auth', '/productos', '/uploads'].map(ruta =>
        [ruta, 'http://127.0.0.1:' + (PORT || '3000')]))
    }
  }
})
