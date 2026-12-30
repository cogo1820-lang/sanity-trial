import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import {getRouteSeo, injectRouteSeo} from './worker/routeSeo.js';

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
plugins: [react(), {
  name: 'dtz-route-seo',
  apply: 'serve',
  async transformIndexHtml(html, context) {
    try {
      const pathname = new URL(
        context.originalUrl || context.path,
        'http://localhost'
      ).pathname;
      const route = await getRouteSeo(pathname);
      return route ? injectRouteSeo(html, route) : html;
    } catch (error) {
      console.warn('Route SEO unavailable:', error.message);
      return html;
    }
  }
}],
});
