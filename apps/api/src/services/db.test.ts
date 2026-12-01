import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createDb, type Db, pingDb } from "./db.ts";

// Nothing listens on port 1, so connections are refused right away.
const UNREACHABLE = "postgres://spook:spook@127.0.0.1:1/spook";

describe("pingDb", () => {
  it("runs select 1", async () => {
    const queries: string[] = [];
    const fake = (async (strings: TemplateStringsArray) => {
      queries.push(strings.join("?"));
      return [];
    }) as unknown as Db;
    await pingDb(fake);
    assert.deepEqual(queries, ["select 1"]);
  });

  it("rejects when PostgreSQL is unreachable", async () => {
    const db = createDb(UNREACHABLE);
    try {
      await assert.rejects(pingDb(db));
    } finally {
      await db.end({ timeout: 0 });
    }
  });
});

describe("createDb", () => {
  it("does not connect before the first query", async () => {
    const db = createDb(UNREACHABLE);
    await db.end({ timeout: 0 });
  });
});
