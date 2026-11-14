import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { contentPlugin } from "./content/plugin";

export default defineConfig({
  plugins: [contentPlugin(), react(), tailwindcss(), cloudflare()],
});
