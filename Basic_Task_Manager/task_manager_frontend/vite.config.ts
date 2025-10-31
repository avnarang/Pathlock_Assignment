import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,      // must match the CORS origin you whitelisted in the .NET backend
    strictPort: true // fail if 5173 is taken so you notice and can update backend CORS if needed
  },
  preview: {
    port: 5173
  }
});
