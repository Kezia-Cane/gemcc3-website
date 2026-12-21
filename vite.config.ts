import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: { outDir: "dist", assetsInlineLimit: 0 },
  preview: { port: 4173, strictPort: true },
  test: { include: ["src/**/*.test.ts"], environment: "node" },
} as never);
