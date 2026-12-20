import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('mermaid') || id.includes('cytoscape') || id.includes('d3-')) {
              return 'vendor-mermaid';
            }
            if (id.includes('katex') || id.includes('remark-math') || id.includes('rehype-katex')) {
              return 'vendor-katex';
            }
            if (id.includes('highlight.js') || id.includes('react-markdown')) {
              return 'vendor-markdown';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('react-dom') || id.includes('/react/')) {
              return 'vendor-react';
            }
          }
          if (id.includes('/src/data/lessons/')) {
            const name = id.split('/src/data/lessons/')[1] || '';
            const prefix = name.split('-')[0] || 'misc';
            return `lessons-${prefix}`;
          }
        },
      },
    },
  },
});
