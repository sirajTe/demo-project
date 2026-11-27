/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { mockInventoryApi } from "./server/mockApi.ts";

// The mock inventory API runs inside both `vite` (dev) and `vite preview`.
export default defineConfig({
  plugins: [react(), tailwindcss(), mockInventoryApi()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
  },
});
