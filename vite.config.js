import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

base: '/lungfish-pulse/'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})

