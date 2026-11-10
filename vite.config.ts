// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const configDir = path.dirname(fileURLToPath(import.meta.url));

// Server routes need non-VITE_ env vars (e.g. email sending keys) in process.env.
// The base config keeps handling VITE_* client injection; never add these keys to
// a define block — that would leak secrets into the client bundle.
const serverEnv = loadEnv(process.env["NODE_ENV"] ?? "development", process.cwd(), "");
Object.assign(process.env, serverEnv);

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    resolve: {
      alias: {
        // Package managers may nest an entities v7 copy that breaks SSR; pin every
        // entities import to the hoisted v4.5.0.
        "entities/lib/decode.js": path.resolve(configDir, "node_modules/entities/lib/decode.js"),
        "entities/lib/encode.js": path.resolve(configDir, "node_modules/entities/lib/encode.js"),
        entities: path.resolve(configDir, "node_modules/entities"),
      },
    },
  },
});
