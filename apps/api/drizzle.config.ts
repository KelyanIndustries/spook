import { defineConfig } from "drizzle-kit";

// ADR-0019. `pnpm db:generate` writes SQL migrations into drizzle/ from the
// schema. They are applied by `pnpm db:migrate` (src/db/migrate.ts).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
