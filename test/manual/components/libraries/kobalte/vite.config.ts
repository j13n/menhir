// Kobalte 2 on Solid 2. The library ships JSX source, which only this plugin
// compiles.
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [solid()],
  server: {
    host: true,
    port: 5191,
    strictPort: true,
    // In a container the sources are a mounted folder, which sends no file
    // events (compose.yaml).
    watch: process.env.POLL ? { usePolling: true } : undefined,
  },
});
