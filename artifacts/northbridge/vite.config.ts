import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

const workspaceRoot = path.resolve(import.meta.dirname, "../..");

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, workspaceRoot, "");
  const port = Number(process.env.WEB_PORT ?? env.WEB_PORT ?? "5173");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid WEB_PORT: expected a port between 1 and 65535");
  }

  const apiPort = Number(process.env.API_PORT ?? env.API_PORT ?? "5000");
  const apiTarget = process.env.API_TARGET ?? env.API_TARGET ?? `http://127.0.0.1:${apiPort}`;
  const proxy = { "/api": { target: apiTarget, changeOrigin: true } };

  return {
    base: process.env.BASE_PATH ?? env.BASE_PATH ?? "/",
    envDir: workspaceRoot,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
        "@assets": path.resolve(workspaceRoot, "attached_assets"),
      },
      dedupe: ["react", "react-dom"],
    },
    root: import.meta.dirname,
    build: {
      outDir: path.resolve(import.meta.dirname, "dist/public"),
      emptyOutDir: true,
    },
    server: { host: "127.0.0.1", port, strictPort: true, proxy },
    preview: { host: "127.0.0.1", port, strictPort: true, proxy },
  };
});
