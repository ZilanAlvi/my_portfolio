import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Production build goes straight into the backend, which serves it (one Render service).
// In dev, Vite proxies API + static assets to the FastAPI server on :8000.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "../backend/frontend_dist",
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8000",
      "/static": "http://localhost:8000",
    },
  },
});
