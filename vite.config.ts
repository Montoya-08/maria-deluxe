import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const apkDownloadHeaders: Connect.NextHandleFunction = (request, response, next) => {
  if (request.url?.split('?')[0] === '/downloads/maria-deluxe.apk') {
    response.setHeader('Content-Type', 'application/vnd.android.package-archive');
    response.setHeader('Content-Disposition', 'attachment; filename="maria-deluxe.apk"');
  }
  next();
};

const apkHeadersPlugin: Plugin = {
  name: 'maria-deluxe-apk-download-headers',
  configureServer(server) {
    server.middlewares.use(apkDownloadHeaders);
  },
  configurePreviewServer(server) {
    server.middlewares.use(apkDownloadHeaders);
  },
};

export default defineConfig({
  plugins: [apkHeadersPlugin, react(), tailwindcss()],
  server: {
    watch: {
      ignored: ['**/mobile/build/**', '**/mobile/.dart_tool/**', '**/dist/**'],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
