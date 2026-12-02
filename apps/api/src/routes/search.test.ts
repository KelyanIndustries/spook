import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { StopResult } from "../services/stops.ts";
import { testApp } from "../test-app.ts";

const flagey: StopResult = {
  id: "stib:1",
  name: "FLAGEY",
  lat: 50.826,
  lon: 4.366,
  feed: "stib",
  modes: ["BUS", "TRAM"],
};

/** Calls /search with a fake search that records what it was asked. */
async function search(path: string) {
  const queries: string[] = [];
  const app = testApp({
    search: {
      searchStops: async (query) => {
        queries.push(query);
        return [flagey];
      },
    },
  });
  const res = await app.request(path);
  return { res, queries };
}

describe("GET /search", () => {
  it("returns the stops found for q", async () => {
    const { res, queries } = await search("/search?q=flagy");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { stops: [flagey] });
    assert.deepEqual(queries, ["flagy"]);
  });

  it("trims q", async () => {
    const { queries } = await search("/search?q=%20flagy%20");
    assert.deepEqual(queries, ["flagy"]);
  });

  const invalid: [string, string][] = [
    ["without q", "/search"],
    ["when q is too short", "/search?q=f"],
    ["when q is only spaces", "/search?q=%20%20%20"],
    ["when q is too long", `/search?q=${"a".repeat(101)}`],
  ];
  for (const [label, path] of invalid) {
    it(`returns 400 ${label}, without searching`, async () => {
      const { res, queries } = await search(path);
      assert.equal(res.status, 400);
      assert.deepEqual(queries, []);
    });
  }
});
