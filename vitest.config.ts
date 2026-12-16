import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { tanstackRouterGenerator } from "@tanstack/router-plugin/vite";
import path from "node:path";

export default defineConfig({
  // Refresh the generated route tree so new file routes are included in sitemap tests.
  plugins: [tanstackRouterGenerator(), react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
