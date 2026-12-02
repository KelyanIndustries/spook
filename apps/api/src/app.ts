import { Hono } from "hono";
import { cors } from "hono/cors";
import { type HealthOptions, healthRoutes } from "./routes/health.ts";
import { type SearchOptions, searchRoutes } from "./routes/search.ts";

export interface AppOptions {
  health: HealthOptions;
  /** Origins allowed to call the API from a browser. Empty: same origin only. */
  corsOrigins?: string[];
  /** Options for the search functionality. */
  search: SearchOptions;
}

export function createApp({ health, search, corsOrigins = [] }: AppOptions) {
  // Keep routes chained: the typed client (hono/client) reads them from the
  // return type.
  return new Hono()
    .use(cors({ origin: corsOrigins }))
    .route("/search", searchRoutes(search))
    .route("/health", healthRoutes(health));
}

/** Type for the front-end client: `hc<AppType>(baseUrl)`. */
export type AppType = ReturnType<typeof createApp>;
