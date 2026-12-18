import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // La sesión de la demo vive en memoria: no toca el localStorage de tucoding
  define: { localStorage: 'globalThis.__demoStorage' },
  esbuild: { pure: ['console.log'] },
})
