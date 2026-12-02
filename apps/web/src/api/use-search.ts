import type { InferResponseType } from "hono/client";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "./client";

type SearchResponse = InferResponseType<typeof api.search.$get, 200>;

/** A stop, a place or an address, as GET /search returns them. */
export type SearchResult = SearchResponse["results"][number];

export type SearchState =
  | { status: "idle" }
  | { status: "loading"; results: SearchResult[] }
  | { status: "done"; results: SearchResult[] }
  | { status: "error" };

/** Same bounds as the API: shorter queries are not sent. */
export const MIN_QUERY_LENGTH = 2;

/** Waits for a pause in typing before asking the API. */
const DEBOUNCE_MS = 180;

/**
 * Searches stops, places and addresses while the user types (ADR-0018),
 * in the app language. A new query cancels the request still running, so
 * an old answer never replaces a newer one. While loading, the previous
 * results stay on screen to avoid flicker.
 */
export function useSearch(query: string): SearchState {
  const { i18n } = useTranslation();
  const [state, setState] = useState<SearchState>({ status: "idle" });
  const q = query.trim();

  useEffect(() => {
    if (q.length < MIN_QUERY_LENGTH) {
      setState({ status: "idle" });
      return;
    }
    setState((previous) => ({
      status: "loading",
      results: "results" in previous ? previous.results : [],
    }));
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api.search
        .$get(
          { query: { q, lang: i18n.language } },
          { init: { signal: controller.signal } },
        )
        .then(async (res) => {
          if (!res.ok) throw new Error(`Search answered ${res.status}`);
          const body = (await res.json()) as SearchResponse;
          setState({ status: "done", results: body.results });
        })
        .catch(() => {
          if (!controller.signal.aborted) setState({ status: "error" });
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, i18n.language]);

  return state;
}
