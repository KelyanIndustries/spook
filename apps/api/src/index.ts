import { serve } from "@hono/node-server";
import postgres from "postgres";
import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { otpCheck, postgresCheck } from "./health.ts";

const config = loadConfig();

// Connects lazily, so the API starts even if PostgreSQL is not up yet.
const sql = postgres(config.databaseUrl, {
  connect_timeout: 5,
  onnotice: () => {},
});

const app = createApp({
  checks: {
    postgres: postgresCheck(sql),
    otp: otpCheck(config.otpUrl),
  },
});

const server = serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`Spook API listening on port ${info.port}`);
});

function shutdown(signal: NodeJS.Signals) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await sql.end({ timeout: 5 });
    process.exit(0);
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
