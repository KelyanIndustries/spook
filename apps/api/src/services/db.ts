import postgres, { type Sql } from "postgres";

export type Db = Sql;

/** Connects lazily, so the API starts even if PostgreSQL is not up yet. */
export function createDb(databaseUrl: string): Db {
  return postgres(databaseUrl, {
    connect_timeout: 5,
    onnotice: () => {},
  });
}

export async function pingDb(db: Db): Promise<void> {
  await db`select 1`;
}
