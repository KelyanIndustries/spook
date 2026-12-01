import { sql } from "drizzle-orm";
import { doublePrecision, index, pgTable, text } from "drizzle-orm/pg-core";

/**
 * Stop index for the search box (ADR-0018). One row per station, or per
 * stop when it has no station: quays and platforms are grouped. Rebuilt
 * from OTP when the graph changes.
 */
export const stops = pgTable(
  "stops",
  {
    /** OTP id of the station, or of the stop, e.g. "sncb:gs:nmbssncb:8814001". */
    id: text().primaryKey(),
    /** Name as published by the operator (ADR-0012). */
    name: text().notNull(),
    lat: doublePrecision().notNull(),
    lon: doublePrecision().notNull(),
    /** Feed id from the OTP build config: sncb, tec, stib or delijn. */
    feed: text().notNull(),
    /** Transport modes served, e.g. ["BUS", "TRAM"]. */
    modes: text().array().notNull(),
    /** OTP ids of the stops grouped in this row. */
    stopIds: text("stop_ids").array().notNull(),
  },
  (table) => [
    // Typo and accent tolerant search, see the extensions migration.
    index("stops_name_trgm_idx").using(
      "gin",
      sql`immutable_unaccent(lower(${table.name})) gin_trgm_ops`,
    ),
  ],
);
