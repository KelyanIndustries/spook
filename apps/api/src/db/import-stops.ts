// Rebuilds the stop index (ADR-0018) from the OTP graph. Run it after the
// migrations and after each graph build: `pnpm db:import-stops` in dev, or
// `docker compose run --rm api node apps/api/src/db/import-stops.ts`.

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { loadConfig } from "../config.ts";
import { fetchStopIndexData } from "../services/otp.ts";
import { groupStops } from "../stops/group.ts";
import { stops } from "./schema.ts";

/** Rows per INSERT, well under PostgreSQL's limit of 65,535 parameters. */
const BATCH_SIZE = 1000;

const config = loadConfig();
const data = await fetchStopIndexData(config.otpUrl);
const rows = groupStops(data.stations, data.stops);

const client = postgres(config.databaseUrl, { max: 1, onnotice: () => {} });
try {
  // One transaction, so searches never see a half-filled index.
  await drizzle({ client }).transaction(async (tx) => {
    await tx.delete(stops);
    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      await tx.insert(stops).values(rows.slice(i, i + BATCH_SIZE));
    }
  });
  console.log(
    `Imported ${rows.length} rows from ${data.stations.length} stations and ${data.stops.length} stops`,
  );
} finally {
  await client.end();
}
