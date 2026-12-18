import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Caminhos relativos funcionam tanto no subdiretório do GitHub Pages
  // quanto no pacote desktop do Tauri.
  base: "./",
  plugins: [react()],
});
