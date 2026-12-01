import { Hono } from "hono";
import { type Checks, DEFAULT_CHECK_TIMEOUT_MS, runChecks } from "./health.ts";

export interface AppOptions {
  checks: Checks;
  checkTimeoutMs?: number;
}

export function createApp({
  checks,
  checkTimeoutMs = DEFAULT_CHECK_TIMEOUT_MS,
}: AppOptions) {
  // Keep routes chained: the typed client (hono/client) reads them from the
  // return type.
  return new Hono().get("/health", async (c) => {
    const report = await runChecks(checks, checkTimeoutMs);
    return c.json(report, report.status === "ok" ? 200 : 503);
  });
}

/** Type for the front-end client: `hc<AppType>(baseUrl)`. */
export type AppType = ReturnType<typeof createApp>;
