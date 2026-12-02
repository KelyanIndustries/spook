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
 * finds "FLAGEY" while typing. Each word of the query must also be found
 * in the name: "chu liege" does not give "LIEGE Chalet", and "rue haute 12"
 * gives no stop, which leaves room for the addresses. A word counts as
 * found when a word of the name starts with it, for the word being typed:
 * "gare du m" already gives "GARE DU MIDI". The words only hold letters
 * and digits, so they are safe in the regular expression. The best
 * matches come first, closest whole names before partial ones.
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
      and not exists (
        select 1
        from regexp_split_to_table(q.q, '[^[:alnum:]]+') as word
        where word <> ''
          and not (
            word <% immutable_unaccent(lower(name))
            or immutable_unaccent(lower(name)) ~ ('\\m' || word)
          )
      )
    order by
      word_similarity(q.q, immutable_unaccent(lower(name)))
        + similarity(q.q, immutable_unaccent(lower(name))) desc,
      name
    limit ${limit}
  `;
}
