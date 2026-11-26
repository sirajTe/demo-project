/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// `vite build --mode profile` swaps in React's profiling build (unminified) so the
// Profiler and React DevTools report render timings in a production bundle.
export default defineConfig(({ mode }) => {
  const profile = mode === "profile";

  return {
    plugins: [react(), tailwindcss()],
    resolve: profile ? { alias: { "react-dom/client": "react-dom/profiling" } } : {},
    build: profile ? { minify: false } : {},
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
    },
  };
});
