// The Solid 2 pages: Menhir's, the repo's test Dialog with
// createScrollLock, and Kobalte's, whose JSX source this plugin compiles too.
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [solid()],
  server: { host: true, port: 5180 },
});
