import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // A fake browser so tests can show pages without a real browser
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
  },
})
