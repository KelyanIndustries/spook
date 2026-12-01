import { Hono } from "hono";
import { type HealthOptions, healthRoutes } from "./routes/health.ts";

export interface AppOptions {
  health: HealthOptions;
}

export function createApp({ health }: AppOptions) {
  // Keep routes chained: the typed client (hono/client) reads them from the
  // return type.
  return new Hono().route("/health", healthRoutes(health));
}

/** Type for the front-end client: `hc<AppType>(baseUrl)`. */
export type AppType = ReturnType<typeof createApp>;
