// @lovable.dev/vite-tanstack-config already includes the required TanStack, React,
// Tailwind, Nitro and path-alias plugins. Do not register them a second time.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Keep the SSR error wrapper used by the application.
    server: { entry: "server" },
  },
  // Lovable keeps its platform default. For the self-hosted Docker build,
  // NITRO_PRESET=node-server produces a standalone Node.js server.
  nitro: process.env["NITRO_PRESET"]
    ? { preset: process.env["NITRO_PRESET"] }
    : {},
});
