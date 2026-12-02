import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Db } from "./db.ts";
import { SEARCH_LIMIT, type StopResult, searchStops } from "./stops.ts";

const flagey: StopResult = {
  id: "stib:1",
  name: "FLAGEY",
  lat: 50.826,
  lon: 4.366,
  feed: "stib",
  modes: ["BUS", "TRAM"],
};

/** Records the query and its parameters, answers with `rows`. */
function fakeDb(rows: StopResult[]) {
  const calls: { sql: string; values: unknown[] }[] = [];
  const db = (async (strings: TemplateStringsArray, ...values: unknown[]) => {
    calls.push({ sql: strings.join("?"), values });
    return rows;
  }) as unknown as Db;
  return { db, calls };
}

describe("searchStops", () => {
  it("returns the rows of the stop index", async () => {
    const { db } = fakeDb([flagey]);
    assert.deepEqual(await searchStops(db, "flagy"), [flagey]);
  });

  it("passes the query as a parameter, never in the SQL text", async () => {
    const { db, calls } = fakeDb([]);
    await searchStops(db, "'; drop table stops; --");
    assert.equal(calls[0]?.values[0], "'; drop table stops; --");
    assert.doesNotMatch(calls[0]?.sql ?? "", /drop table/);
  });

  it("matches without accents or case, on the words of the name", async () => {
    const { db, calls } = fakeDb([]);
    await searchStops(db, "flagy");
    const sql = calls[0]?.sql ?? "";
    assert.match(sql, /immutable_unaccent\(lower\(\?\)\)/);
    assert.match(sql, /<% immutable_unaccent\(lower\(name\)\)/);
  });

  it("requires each word of the query in the name", async () => {
    const { db, calls } = fakeDb([]);
    await searchStops(db, "chu liege");
    const sql = calls[0]?.sql ?? "";
    assert.match(sql, /regexp_split_to_table\(q\.q, '\[\^\[:alnum:\]\]\+'\)/);
    assert.match(sql, /word <% immutable_unaccent\(lower\(name\)\)/);
  });

  it("accepts a word that starts a word of the name, while typing", async () => {
    const { db, calls } = fakeDb([]);
    await searchStops(db, "gare du m");
    const sql = calls[0]?.sql ?? "";
    assert.match(
      sql,
      /immutable_unaccent\(lower\(name\)\) ~ \('\\m' \|\| word\)/,
    );
  });

  it("limits the results", async () => {
    const { db, calls } = fakeDb([]);
    await searchStops(db, "flagy");
    assert.equal(calls[0]?.values[1], SEARCH_LIMIT);
    await searchStops(db, "flagy", 3);
    assert.equal(calls[1]?.values[1], 3);
  });
});
