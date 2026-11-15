import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// El cliente corre en http://localhost:5173 y la API de Laravel en http://localhost:8000:
// son orígenes distintos, por eso Laravel tiene CORS habilitado (config/cors.php).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
})
