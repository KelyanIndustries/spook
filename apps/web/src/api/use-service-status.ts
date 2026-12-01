import { useEffect, useState } from "react";
import { api } from "./client";

/**
 * - ok: the API and its dependencies answer
 * - degraded: the API answers but PostgreSQL or OTP does not (503)
 * - offline: the API does not answer
 */
export type ServiceStatus = "checking" | "ok" | "degraded" | "offline";

/** Calls GET /health once, when the component mounts. */
export function useServiceStatus(): ServiceStatus {
  const [status, setStatus] = useState<ServiceStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();
    api.health
      .$get(undefined, { init: { signal: controller.signal } })
      .then((res) => setStatus(res.ok ? "ok" : "degraded"))
      .catch(() => {
        if (!controller.signal.aborted) setStatus("offline");
      });
    return () => controller.abort();
  }, []);

  return status;
}
