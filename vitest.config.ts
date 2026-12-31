import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
      "server-only": fileURLToPath(new URL("./tests/bos.ts", import.meta.url)),
    },
  },
  test: { setupFiles: ["tests/kurulum.tsx"], include: ["tests/**/*.test.{ts,tsx}"] },
});
