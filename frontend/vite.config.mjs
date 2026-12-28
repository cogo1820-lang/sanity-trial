import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    proxy: {
      "/sanity-query": {
        target: "https://deoat4mk.api.sanity.io",
        changeOrigin: true,
        configure: (proxy) => {
  proxy.on('proxyReq', request => {
    request.removeHeader('cookie');
    request.removeHeader('authorization');
  });
},
        rewrite: path => path.replace(/^\/sanity-query/, "/v2025-02-19/data/query/production"),
      },
    },
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react()],
});
