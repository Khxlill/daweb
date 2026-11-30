import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

// Nitro picks a deploy preset from the host it builds on (Vercel, Netlify,
// Cloudflare…) and falls back to a plain Node server locally.
export default defineConfig(({ command }) => ({
  resolve: { tsconfigPaths: true },
  server: { host: "127.0.0.1", port: 5173 },
  plugins: [
    tailwindcss(),
    // Use src/server.ts (SSR error wrapper) as the server entry.
    tanstackStart({ server: { entry: "server" } }),
    viteReact(),
    ...(command === "build" ? [nitro()] : []),
  ],
}));
