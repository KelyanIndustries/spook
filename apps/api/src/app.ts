import { Hono } from "hono";
import { cors } from "hono/cors";
import { type HealthOptions, healthRoutes } from "./routes/health.ts";

export interface AppOptions {
  health: HealthOptions;
  /** Origins allowed to call the API from a browser. Empty: same origin only. */
  corsOrigins?: string[];
}

export function createApp({ health, corsOrigins = [] }: AppOptions) {
  // Keep routes chained: the typed client (hono/client) reads them from the
  // return type.
  return new Hono()
    .use(cors({ origin: corsOrigins }))
    .route("/health", healthRoutes(health));
}

/** Type for the front-end client: `hc<AppType>(baseUrl)`. */
export type AppType = ReturnType<typeof createApp>;
