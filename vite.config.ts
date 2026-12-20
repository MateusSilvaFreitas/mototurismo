import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Caminhos relativos: funciona em https://<usuario>.github.io/mototurismo/ e localmente
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
