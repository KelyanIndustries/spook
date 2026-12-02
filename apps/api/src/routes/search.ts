import { type Locale, matchLocale } from "@spook/shared";
import { Hono } from "hono";
import type { PlaceResult } from "../services/photon.ts";
import type { StopResult } from "../services/stops.ts";

export interface SearchOptions {
  searchStops: (query: string, limit: number) => Promise<StopResult[]>;
  searchPlaces: (
    query: string,
    lang: Locale,
    limit: number,
  ) => Promise<PlaceResult[]>;
}

export type SearchResult = ({ type: "stop" } & StopResult) | PlaceResult;

export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 100;
/** Stops come first, so they are capped to leave room for places. */
export const MAX_STOPS = 5;
export const MAX_PLACES = 5;

/**
 * GET /search?q=...&lang=fr: stops from our index, then addresses and
 * places from Photon, in the user's language (ADR-0018). If Photon fails,
 * the stops are still returned. The query is never logged.
 */
export function searchRoutes({ searchStops, searchPlaces }: SearchOptions) {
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
    const lang = matchLocale([c.req.query("lang") ?? ""]);
    const [stops, places] = await Promise.all([
      searchStops(query, MAX_STOPS),
      searchPlaces(query, lang, MAX_PLACES).catch((error: unknown) => {
        console.error(
          "Place search failed:",
          error instanceof Error ? error.message : error,
        );
        return [];
      }),
    ]);
    const results: SearchResult[] = [
      ...stops.map((stop) => ({ type: "stop" as const, ...stop })),
      ...places,
    ];
    return c.json({ results });
  });
}
