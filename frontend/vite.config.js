import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'axios', 'lucide-react'],
          amcharts: [
            '@amcharts/amcharts5',
            '@amcharts/amcharts5/map',
            '@amcharts/amcharts5/themes/Animated',
            '@amcharts/amcharts5-geodata/indonesiaLow'
          ]
        }
      }
    },
    chunkSizeWarningLimit: 700
  }
});
