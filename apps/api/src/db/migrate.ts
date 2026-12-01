// Applies the SQL migrations in drizzle/ (ADR-0019). Run by the `migrate`
// service of the docker-compose stack, or `pnpm db:migrate` in dev.

import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Missing environment variable DATABASE_URL");
}

const client = postgres(databaseUrl, { max: 1, onnotice: () => {} });
try {
  await migrate(drizzle({ client }), {
    migrationsFolder: fileURLToPath(new URL("../../drizzle", import.meta.url)),
  });
  console.log("Migrations applied");
} finally {
  await client.end();
}
