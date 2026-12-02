import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PlaceResult } from "../services/photon.ts";
import type { StopResult } from "../services/stops.ts";
import { testApp } from "../test-app.ts";
import { MAX_PLACES, MAX_STOPS, type SearchOptions } from "./search.ts";

const flagey: StopResult = {
  id: "stib:1",
  name: "FLAGEY",
  lat: 50.826,
  lon: 4.366,
  feed: "stib",
  modes: ["BUS", "TRAM"],
};

const rueHaute: PlaceResult = {
  type: "address",
  id: "osm:N1",
  name: "Rue Haute 12",
  detail: "1000 Bruxelles",
  lat: 50.84,
  lon: 4.35,
};

/** Calls /search with fake searches that record what they were asked. */
async function search(
  path: string,
  searchPlaces: SearchOptions["searchPlaces"] = async () => [rueHaute],
) {
  const calls: unknown[][] = [];
  const app = testApp({
    search: {
      searchStops: async (...args) => {
        calls.push(["stops", ...args]);
        return [flagey];
      },
      searchPlaces: async (...args) => {
        calls.push(["places", ...args]);
        return searchPlaces(...args);
      },
    },
  });
  const res = await app.request(path);
  return { res, calls };
}

describe("GET /search", () => {
  it("returns the stops first, then the places", async () => {
    const { res } = await search("/search?q=flagy");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      results: [{ type: "stop", ...flagey }, rueHaute],
    });
  });

  it("searches both with the trimmed query and the limits", async () => {
    const { calls } = await search("/search?q=%20flagy%20&lang=nl");
    assert.deepEqual(calls, [
      ["stops", "flagy", MAX_STOPS],
      ["places", "flagy", "nl", MAX_PLACES],
    ]);
  });

  for (const [lang, expected] of [
    ["fr", "fr"],
    ["nl-BE", "nl"],
    ["de", "en"],
    ["", "en"],
  ]) {
    it(`searches places in ${expected} for lang=${lang}`, async () => {
      const { calls } = await search(`/search?q=flagy&lang=${lang}`);
      assert.equal(calls[1]?.[2], expected);
    });
  }

  it("still returns the stops when the place search fails", async () => {
    const { res } = await search("/search?q=flagy", async () => {
      throw new Error("Photon answered with status 503");
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      results: [{ type: "stop", ...flagey }],
    });
  });

  const invalid: [string, string][] = [
    ["without q", "/search"],
    ["when q is too short", "/search?q=f"],
    ["when q is only spaces", "/search?q=%20%20%20"],
    ["when q is too long", `/search?q=${"a".repeat(101)}`],
  ];
  for (const [label, path] of invalid) {
    it(`returns 400 ${label}, without searching`, async () => {
      const { res, calls } = await search(path);
      assert.equal(res.status, 400);
      assert.deepEqual(calls, []);
    });
  }
});
