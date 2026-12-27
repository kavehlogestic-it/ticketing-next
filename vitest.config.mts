import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // Throws outside a Next.js server build.
      "server-only": path("./src/test/empty.ts"),
    },
  },
  test: { include: ["src/**/*.test.ts"], restoreMocks: true, unstubGlobals: true },
});
