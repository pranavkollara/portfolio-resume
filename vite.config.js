import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the built site work on GitHub Pages under any repo name
export default defineConfig({
  plugins: [react()],
  base: "./",
  // compile down to syntax older browsers understand (Safari 13+, Chrome/Edge 80+, Firefox 78+)
  build: { target: ["es2019", "chrome80", "edge80", "firefox78", "safari13"] },
});
