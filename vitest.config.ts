import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    // A test that needs a second attempt is not deterministic. Never hide that.
    retry: 0,
    // An `.only` left behind would silently skip the rest of the suite.
    allowOnly: false,
  },
})
