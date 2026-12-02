# apps/api

The Spook API, built with Hono on Node.js. It sits between the PWA and
OpenTripPlanner: it applies exclusions, adds real-time status, scores and
reports, and stores community data.

See [ADR-0005](../../docs/adr/0005-api-framework-hono.md),
[ADR-0006](../../docs/adr/0006-routing-engine-opentripplanner-2.md) and
[ADR-0007](../../docs/adr/0007-exclusion-strategy.md).

## Running it

Node runs the TypeScript sources directly, there is no build step. Only
erasable syntax is allowed (no `enum`, no `namespace`), `erasableSyntaxOnly`
in the tsconfig catches it.

With PostgreSQL and OTP running (see [infra/](../../infra/README.md)):

```sh
cp .env.example .env   # adjust the ports to match infra/.env
pnpm dev               # restarts on change
```

Or in Docker, with the rest of the stack: `docker compose up -d` in `infra/`.

| Variable | Default | Use |
|---|---|---|
| `PORT` | `3000` | |
| `DATABASE_URL` | required | `postgres://user:password@host:port/db` |
| `OTP_URL` | required | Base URL of OpenTripPlanner, e.g. `http://127.0.0.1:8080` |
| `PHOTON_URL` | required | Base URL of Photon, the geocoder for addresses and places, e.g. `http://127.0.0.1:2322` |
| `CORS_ORIGINS` | empty | Browser origins allowed to call the API, comma-separated, e.g. `http://localhost:8081`. Only needed when the web app runs on another origin, as in dev |

## Layout

```
src/
├── index.ts      entry point: reads the config, connects, starts the server
├── app.ts        createApp(): mounts the routes, exports AppType
├── config.ts     environment variables
├── routes/       one file per route group, mounted in app.ts
├── services/     clients for external dependencies (PostgreSQL, OTP, Photon)
└── lib/          shared helpers with no dependency on the rest
```

Routes get their dependencies from `createApp()`, they don't import
`services/` themselves. `index.ts` is the only place that wires real services,
so tests can pass fakes. Tests sit next to the file they test
(`routes/health.test.ts`).

## Routes

| Route | Answer |
|---|---|
| `GET /health` | `200` if PostgreSQL and OTP answer within 2 s, `503` otherwise, with the status of each: `{"status":"ok","checks":{"postgres":"ok","otp":"ok"}}` |
| `GET /search?q=flagy&lang=fr` | Up to 5 stops from our index, tolerant to typos and accents, then up to 5 addresses and places from Photon in `lang` (`fr`, `nl` or `en`, default `en`), see [ADR-0018](../../docs/adr/0018-search-stops-and-places.md). `q` is 2 to 100 characters, otherwise `400`. If Photon fails, the stops are still returned. The query is never logged. Example below. |

```json
{
  "results": [
    { "type": "stop", "id": "stib:1280B", "name": "FLAGEY", "lat": 50.83, "lon": 4.37, "feed": "stib", "modes": ["BUS", "TRAM"] },
    { "type": "place", "id": "osm:N8751284723", "name": "Flagey", "detail": "1050 Ixelles", "lat": 50.83, "lon": 4.37 },
    { "type": "address", "id": "osm:N2665165790", "name": "Rue Haute 12", "detail": "1000 Bruxelles", "lat": 50.84, "lon": 4.35 }
  ]
}
```

## Typed client

The package exports the type of the app. The front-end uses it with Hono's
client, so routes, parameters and responses are typed end to end:

```ts
import { hc } from "hono/client";
import type { AppType } from "@spook/api";

const api = hc<AppType>("http://127.0.0.1:3000");
const res = await api.health.$get();
```

Routes must stay chained, in `createApp` (`.route(...).route(...)`) and in
each route file (`.get(...).post(...)`),
otherwise the type loses them.

## Database

The schema is in [`src/db/schema.ts`](src/db/schema.ts), written with
Drizzle ([ADR-0019](../../docs/adr/0019-database-access-drizzle.md)).

- `pnpm db:generate` writes a SQL migration into [`drizzle/`](drizzle/)
  after a schema change. Commit it with the change.
- For what Drizzle can't express (extensions, functions), write a custom
  migration: `pnpm db:generate --custom --name <name>`.
- `pnpm db:migrate` applies the migrations to `DATABASE_URL`. In the
  docker-compose stack, the `migrate` service does it before the API
  starts.

| Table | Content |
|---|---|
| `stops` | Stop index for the search box, one row per station ([ADR-0018](../../docs/adr/0018-search-stops-and-places.md)) |

### Stop index

`pnpm db:import-stops` rebuilds the `stops` table from the graph of
`OTP_URL`. Run it after the migrations and after each graph build. It
replaces the whole table in one transaction, in about 5 seconds.

Grouping, in [`src/stops/group.ts`](src/stops/group.ts):

- A station with its quays and platforms gives one row. SNCB, TEC and the
  STIB metro have stations.
- Stops without a station (De Lijn, most of STIB) are grouped by feed and
  name, when they stand within 500 m of each other. So "FLAGEY" is one row
  for its ten STIB stops, but two "Tongerlo Bosstraat" in different towns
  stay apart.
- Stops that no route serves are left out.

With the Belgian graph of 2026-12-01: 69,197 stops give 30,322 rows (SNCB
637, STIB 930, TEC 15,704, De Lijn 13,051).

## Tests

`pnpm test` runs the `*.test.ts` files with Node's test runner. They use
`app.request()` with fake dependencies, so they need neither PostgreSQL nor
OTP.

`pnpm test:coverage` runs them with [c8](https://github.com/bcoe/c8) and
prints coverage per file. It fails under 80% of lines or branches, see
[`.c8rc.json`](.c8rc.json). Files without any test count as 0%, except
`src/index.ts` and `src/db/migrate.ts`, which only wire things together and
are checked by running the stack.
The "Test coverage" job runs it on every pull request and shows the table in
the run summary.
