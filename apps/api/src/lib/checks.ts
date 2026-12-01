export type CheckStatus = "ok" | "error";

/** Resolves if the dependency answers, rejects otherwise. */
export type Check = (signal: AbortSignal) => Promise<void>;

export interface CheckReport<Name extends string> {
  status: CheckStatus;
  checks: Record<Name, CheckStatus>;
}

export const DEFAULT_CHECK_TIMEOUT_MS = 2000;

/** Runs every check in parallel. A check that takes too long counts as failed. */
export async function runChecks<Name extends string>(
  checks: Record<Name, Check>,
  timeoutMs: number = DEFAULT_CHECK_TIMEOUT_MS,
): Promise<CheckReport<Name>> {
  const names = Object.keys(checks) as Name[];
  const statuses = await Promise.all(
    names.map((name) => runCheck(name, checks[name], timeoutMs)),
  );
  const results = Object.fromEntries(
    names.map((name, i) => [name, statuses[i]]),
  ) as Record<Name, CheckStatus>;
  return {
    status: statuses.every((s) => s === "ok") ? "ok" : "error",
    checks: results,
  };
}

async function runCheck(
  name: string,
  check: Check,
  timeoutMs: number,
): Promise<CheckStatus> {
  const signal = AbortSignal.timeout(timeoutMs);
  // Some checks (PostgreSQL) can't be cancelled, so stop waiting on timeout.
  const timedOut = new Promise<never>((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), {
      once: true,
    });
  });
  try {
    await Promise.race([check(signal), timedOut]);
    return "ok";
  } catch (error) {
    console.error(`Check "${name}" failed:`, error);
    return "error";
  }
}
