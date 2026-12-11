// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Plugin, ViteDevServer } from "vite";

import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isGithubPagesBuild = process.env.GITHUB_PAGES === "true";

// The dev server rewrites MapLibre's tile worker to /@oj-start/hmr/<name>.mjs but never serves
// it, so the Klimascope atlas renders an empty map in preview. Answering that URL from the
// installed package keeps the map working while developing; production builds bundle the worker
// normally and are unaffected.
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
    // MapLibre creates its tile worker from its own dist file; keeping the package out of
    // Vite's dependency pre-bundling lets the dev server serve that worker instead of 404ing.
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
    ...(isGithubPagesBuild ? { spa: { enabled: true } } : {}),
  },
});
