# infra

docker-compose stack, used for local development and in production on one
VPS. See [ADR-0013](../docs/adr/0013-deployment-docker-compose-vps.md).

## Requirements

- Docker with Compose v2 (Docker Desktop on Windows and macOS).
- Enough memory for OpenTripPlanner. Docker Desktop must be allowed more
  memory than `OTP_BUILD_MEMORY` (Settings, Resources).

## Getting started

Run everything from this folder.

```sh
cp .env.example .env
docker compose up -d postgres
```

PostgreSQL is then reachable on `127.0.0.1:5432` (or `POSTGRES_PORT`), with
the database, user and password from `.env`. Data is kept in the
`spook_postgres-data` volume.

OTP needs a graph before it can start. Put the GTFS feeds (file names
containing `gtfs`, ending in `.zip`) and the OSM extract (`.pbf`) in
`otp/data/`, then:

```sh
docker compose run --rm otp-builder   # writes otp/data/graph.obj
docker compose up -d otp
```

Without `graph.obj`, the `otp` container exits and keeps restarting.

The GraphQL API is then at `http://127.0.0.1:8080/otp/gtfs/v1` and the debug
map at `http://127.0.0.1:8080/`.

To stop: `docker compose down`. Add `-v` to also delete the database.

## Services

| Service | Status | Exposed | Notes |
|---|---|---|---|
| `postgres` | Done | `127.0.0.1` only | PostgreSQL 18 |
| `otp` | Done | `127.0.0.1` only | OpenTripPlanner, `--load --serve` |
| `otp-builder` | Done | no | Builds the graph (`--build --save`), `build` profile, run on demand |
| `caddy` | Planned | 80/443 | HTTPS, serves the PWA, proxies `/api` |
| `api` | Planned | no | Hono, built from `apps/api` |
| `collector` | From M3 | no | Real-time history |

Planned: downloading the feeds before each build, nightly graph rebuilds and
daily `pg_dump` backups.

## Configuration

All settings are in `.env`, see [`.env.example`](.env.example).

| Variable | Default | Use |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | `spook` | Created on first start only |
| `POSTGRES_PORT` | `5432` | Host port, change it if a local PostgreSQL already uses 5432 |
| `OTP_VERSION` | `2.10.0` | Image tag of `opentripplanner/opentripplanner` |
| `OTP_PORT` | `8080` | Host port |
| `OTP_DATA_DIR` | `./otp/data` | Feeds, OSM extract, OTP config and `graph.obj` |
| `OTP_SERVE_MEMORY` | `6g` | Java heap when serving |
| `OTP_BUILD_MEMORY` | `10g` | Java heap when building |

## Measurements

| Graph | Build | Serving memory |
|---|---|---|
| STIB GTFS only, no OSM (test, 2026-12-01) | 13 s, `graph.obj` 21 MB | ~540 MB |
| Belgium (4 GTFS + OSM) | To measure | To measure |

Still to measure in M0: graph build time and peak memory for Belgium, OTP
memory use and response time when serving, and the VPS size this requires.
