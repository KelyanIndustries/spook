import { Hono } from "hono";
import {
  type Check,
  DEFAULT_CHECK_TIMEOUT_MS,
  runChecks,
} from "../lib/checks.ts";

export interface HealthChecks {
  postgres: Check;
  otp: Check;
}

export interface HealthOptions {
  checks: HealthChecks;
  checkTimeoutMs?: number;
}

/** GET /health: 200 if PostgreSQL and OTP answer, 503 otherwise. */
export function healthRoutes({
  checks,
  checkTimeoutMs = DEFAULT_CHECK_TIMEOUT_MS,
}: HealthOptions) {
  return new Hono().get("/", async (c) => {
    const report = await runChecks(checks, checkTimeoutMs);
    return c.json(report, report.status === "ok" ? 200 : 503);
  });
}
