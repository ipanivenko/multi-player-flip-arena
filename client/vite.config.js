import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Use relative paths for assets (important for deployment)
  server: {
    host: '0.0.0.0', // Listen on all local IPs (for mobile testing + Cloudflare Tunnel)
    allowedHosts: [".trycloudflare.com"],
    proxy: {
      "/socket.io": {
        target: "http://127.0.0.1:3000", // Use 127.0.0.1 instead of localhost for WSL compatibility
        ws: true,
        changeOrigin: true, // Crucial for mobile devices to bypass host checks
        rewriteWsOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
});
