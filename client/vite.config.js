import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // Disable CSP in development to allow eval for Monaco Editor, GSAP, etc.
    middlewareMode: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  // Fix eval issues for Monaco Editor and other libraries
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'monaco-editor'],
    exclude: ['@monaco-editor/react']
  },
  // Allow workers for Monaco Editor
  worker: {
    format: 'es'
  },
  // Disable CSP warnings in development
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          monaco: ['monaco-editor', '@monaco-editor/react']
        }
      }
    }
  }
});
