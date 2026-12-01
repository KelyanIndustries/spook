import type { AppType } from "@spook/api";
import { hc } from "hono/client";

/**
 * Base URL of the Spook API. In production Caddy serves it under /api on the
 * same origin as the app. In dev, set EXPO_PUBLIC_API_URL in .env.
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "/api";

/** Typed client: routes, parameters and responses come from the API (ADR-0005). */
export const api = hc<AppType>(API_URL);
