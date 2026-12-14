import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The big photos live in public/images, so they are copied as they are.
    assetsInlineLimit: 0,
  },
});
