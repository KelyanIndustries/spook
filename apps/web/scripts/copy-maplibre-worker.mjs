// MapLibre GL v6 loads its worker from a separate file that Metro does not
// bundle. Copy it into public/ so it is served next to the app.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve("maplibre-gl/dist/maplibre-gl.mjs"));
const publicDir = new URL("../public/", import.meta.url);
mkdirSync(publicDir, { recursive: true });
copyFileSync(
  join(dist, "maplibre-gl-worker.mjs"),
  new URL("maplibre-gl-worker.mjs", publicDir),
);
