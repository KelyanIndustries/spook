import { serve } from "@hono/node-server";
import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { createDb, pingDb } from "./services/db.ts";
import { pingOtp } from "./services/otp.ts";
import { searchPlaces } from "./services/photon.ts";
import { searchStops } from "./services/stops.ts";

const config = loadConfig();
const db = createDb(config.databaseUrl);

const app = createApp({
  corsOrigins: config.corsOrigins,
  health: {
    checks: {
      postgres: () => pingDb(db),
      otp: (signal) => pingOtp(config.otpUrl, signal),
    },
  },
  search: {
    searchStops: (query, limit) => searchStops(db, query, limit),
    searchPlaces: (query, lang, limit) =>
      searchPlaces(config.photonUrl, query, lang, limit),
  },
});

const server = serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`Spook API listening on port ${info.port}`);
});

function shutdown(signal: NodeJS.Signals) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await db.end({ timeout: 5 });
    process.exit(0);
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
