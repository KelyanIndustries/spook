import { Hono } from "hono";
import type { StopResult } from "../services/stops.ts";

export interface SearchOptions {
  searchStops: (query: string) => Promise<StopResult[]>;
}

export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 100;

/**
 * GET /search?q=...: stops whose name matches the query, best first
 * (ADR-0018). Addresses and places from Photon come later. The query is
 * never logged.
 */
export function searchRoutes({ searchStops }: SearchOptions) {
  return new Hono().get("/", async (c) => {
    const query = c.req.query("q")?.trim() ?? "";
    if (query.length < MIN_QUERY_LENGTH || query.length > MAX_QUERY_LENGTH) {
      return c.json(
        {
          error: `q must be ${MIN_QUERY_LENGTH} to ${MAX_QUERY_LENGTH} characters long`,
        },
        400,
      );
    }
    const stops = await searchStops(query);
    return c.json({ stops });
  });
}
