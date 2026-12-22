import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" để chạy được cả khi host ở đường dẫn con (GitHub Pages).
export default defineConfig({
  base: "./",
  plugins: [react()],
});
