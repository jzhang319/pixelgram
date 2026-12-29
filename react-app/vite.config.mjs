import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Vite inlines every variable whose name starts with one of these into the
  // browser bundle. Listing the two full names (instead of "REACT_APP_")
  // keeps the existing Vercel variables working and exposes nothing else.
  envPrefix: ["REACT_APP_SUPABASE_URL", "REACT_APP_SUPABASE_ANON_KEY"],
  build: {
    // vercel.json and Flask's static_folder both point at react-app/build
    outDir: "build",
    // vercel.json sets the long-lived cache header on /static/*
    assetsDir: "static",
  },
  server: {
    port: 3000,
    proxy: { "/api": "http://localhost:5000" },
  },
});
