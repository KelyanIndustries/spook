import type { Db } from "./db.ts";

/** One stop of the search results, as the `stops` table stores it. */
export interface StopResult {
  id: string;
  name: string;
  lat: number;
  lon: number;
  feed: string;
  modes: string[];
}

export const SEARCH_LIMIT = 10;

/**
 * Searches the stop index (ADR-0018), tolerant to typos, accents and case.
 * `<%` matches the query against the words of the name, so "fla" already
 * finds "FLAGEY" while typing. The best matches come first, closest whole
 * names before partial ones.
 */
export async function searchStops(
  db: Db,
  query: string,
  limit = SEARCH_LIMIT,
): Promise<StopResult[]> {
  return db<StopResult[]>`
    with q as (select immutable_unaccent(lower(${query})) as q)
    select id, name, lat, lon, feed, modes
    from stops, q
    where q.q <% immutable_unaccent(lower(name))
    order by
      word_similarity(q.q, immutable_unaccent(lower(name)))
        + similarity(q.q, immutable_unaccent(lower(name))) desc,
      name
    limit ${limit}
  `;
}
