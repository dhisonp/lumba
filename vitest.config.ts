import { defineConfig } from "vitest/config";
import { contentPlugin } from "./content/plugin";

export default defineConfig({
  plugins: [contentPlugin()],
  test: { include: ["src/**/*.test.ts", "content/**/*.test.ts", "worker/**/*.test.ts"] },
});
