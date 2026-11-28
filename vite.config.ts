// Standard TanStack Start + Vite config so the app builds and runs on any host (Vercel, Render, local).
// Nitro picks the target at build time: Vercel (VERCEL=1) -> .vercel/output; otherwise the Node server preset ->
// .output/server/index.mjs (run with `npm run start`; honours the PORT env var). Set NITRO_PRESET to force another target.
import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig(({ mode }) => {
  // Make every variable in .env / .env.local available to server code (process.env) as well, not only VITE_* ones.
  // Variables already set in the shell win over the files.
  const fileEnv = loadEnv(mode, process.cwd(), "");
  for (const [key, value] of Object.entries(fileEnv)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }

  return {
    // open: true opens http://localhost:8080 in your normal default browser when `npm run dev` starts.
    server: { host: true, port: 8080, open: true },
    resolve: { dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-query"] },
    plugins: [
      tsConfigPaths(),
      // Keep the project's own SSR error wrapper (src/server.ts) as the server entry.
      tanstackStart({ server: { entry: "server" } }),
      nitro(),
      viteReact(),
      tailwindcss(),
    ],
  };
});
