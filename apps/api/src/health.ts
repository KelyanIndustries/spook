import type { Sql } from "postgres";

export type CheckName = "postgres" | "otp";
export type CheckStatus = "ok" | "error";

/** Resolves if the dependency answers, rejects otherwise. */
export type Check = (signal: AbortSignal) => Promise<void>;
export type Checks = Record<CheckName, Check>;

export interface HealthReport {
  status: CheckStatus;
  checks: Record<CheckName, CheckStatus>;
}

export const DEFAULT_CHECK_TIMEOUT_MS = 2000;

export async function runChecks(
  checks: Checks,
  timeoutMs: number = DEFAULT_CHECK_TIMEOUT_MS,
): Promise<HealthReport> {
  const names = Object.keys(checks) as CheckName[];
  const statuses = await Promise.all(
    names.map((name) => runCheck(name, checks[name], timeoutMs)),
  );
  const results = Object.fromEntries(
    names.map((name, i) => [name, statuses[i]]),
  ) as Record<CheckName, CheckStatus>;
  return {
    status: statuses.every((s) => s === "ok") ? "ok" : "error",
    checks: results,
  };
}

async function runCheck(
  name: CheckName,
  check: Check,
  timeoutMs: number,
): Promise<CheckStatus> {
  const signal = AbortSignal.timeout(timeoutMs);
  // Some checks (postgres) can't be cancelled, so stop waiting on timeout.
  const timedOut = new Promise<never>((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), {
      once: true,
    });
  });
  try {
    await Promise.race([check(signal), timedOut]);
    return "ok";
  } catch (error) {
    console.error(`Health check "${name}" failed:`, error);
    return "error";
  }
}

export function postgresCheck(sql: Sql): Check {
  return async () => {
    await sql`select 1`;
  };
}

export function otpCheck(otpUrl: string): Check {
  return async (signal) => {
    const response = await fetch(new URL("/otp/gtfs/v1", otpUrl), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "{ __typename }" }),
      signal,
    });
    await response.text();
    if (!response.ok) {
      throw new Error(`OTP answered with status ${response.status}`);
    }
  };
}
