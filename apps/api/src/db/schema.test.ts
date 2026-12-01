import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getTableConfig, PgDialect } from "drizzle-orm/pg-core";
import { stops } from "./schema.ts";

describe("stops table", () => {
  const config = getTableConfig(stops);

  it("has the columns the search needs", () => {
    assert.deepEqual(
      config.columns.map((column) => column.name),
      ["id", "name", "lat", "lon", "feed", "modes", "stop_ids"],
    );
  });

  it("has an accent-insensitive trigram index on the name", () => {
    const [nameIndex] = config.indexes;
    assert.equal(nameIndex?.config.name, "stops_name_trgm_idx");
    assert.equal(nameIndex?.config.method, "gin");
    const [expression] = nameIndex?.config.columns ?? [];
    const query = new PgDialect().sqlToQuery(expression as never);
    assert.match(
      query.sql,
      /immutable_unaccent\(lower\("stops"\."name"\)\) gin_trgm_ops/,
    );
  });
});
