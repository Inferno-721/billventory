import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
// The Gemini API key is read by the server (server/ai.js), never bundled into the browser.
export default defineConfig({
  plugins: [react()],
})
