import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5291, strictPort: true },
  preview: { port: 5291, strictPort: true },
  build: {
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|zustand)[\\/]/, priority: 2 },
            { name: 'three', test: /node_modules[\\/](three|@react-three|three-stdlib)/ },
            { name: 'motion', test: /node_modules[\\/](gsap|@gsap|lenis)/ },
          ],
        },
      },
    },
  },
});
