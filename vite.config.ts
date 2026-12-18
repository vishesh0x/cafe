import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Cloudflare first, TanStack Start before React. The Cloudflare plugin runs
// SSR in the Workers runtime during dev and generates the deploy config and
// static assets output at build time.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  server: {
    watch: { ignored: ["**/.wrangler/**"] },
  },
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
});
