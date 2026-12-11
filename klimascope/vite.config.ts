// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Plugin, ViteDevServer } from "vite";

import { defineConfig } from "@lovable.dev/vite-tanstack-config";

function serveMaplibreWorker(): Plugin {
  const dist = path.join(process.cwd(), "node_modules", "maplibre-gl", "dist");
  return {
    name: "serve-maplibre-worker",
    enforce: "pre",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (request, response, next) => {
        const name = /^\/@oj-start\/hmr\/(maplibre-gl[\w-]*\.mjs)/.exec(
          (request.url ?? "").split("?")[0] ?? "",
        )?.[1];
        if (!name) {
          next();
          return;
        }
        try {
          const body = await readFile(path.join(dist, name));
          response.setHeader("content-type", "text/javascript; charset=utf-8");
          response.end(body);
        } catch {
          next();
        }
      });
    },
  };
}

export default defineConfig({
  vite: {
    plugins: [serveMaplibreWorker()],
    publicDir: "public",
    server: {
      allowedHosts: [".us5.manus.computer"],
    },
    optimizeDeps: {
      exclude: ["maplibre-gl"],
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
