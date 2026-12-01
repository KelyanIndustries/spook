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

OTP needs a graph before it can start. [`otp/data/build-config.json`](otp/data/build-config.json)
lists the input files and gives each feed a stable id (`sncb`, `tec`, `stib`,
`delijn`). Download them into `otp/data/`:

```sh
cd otp/data
B=https://api-management-discovery-production.azure-api.net/api/gtfs/feed
for op in nmbssncb tec stibmivb delijn; do
  curl -fL -o "$op-gtfs.zip" "$B/$op/static"
done
curl -fL -o belgium.osm.pbf https://download.openstreetmap.fr/extracts/europe/belgium.osm.pbf
cd ../..
```

The OSM extract comes from the OpenStreetMap France mirror, much faster than
Geofabrik (about 50 MB/s against 0.5 MB/s on 2026-12-01). Then:

```sh
docker compose run --rm otp-builder   # writes otp/data/graph.obj
docker compose up -d otp
```

Without `graph.obj`, the `otp` container exits and keeps restarting.

The GraphQL API is then at `http://127.0.0.1:8080/otp/gtfs/v1` and the debug
map at `http://127.0.0.1:8080/`.

Photon, the geocoder for addresses and places
([ADR-0018](../docs/adr/0018-search-stops-and-places.md)), also needs its
data first. Download the Belgian dump that GraphHopper publishes every week,
then import it into the `spook_photon-data` volume:

```sh
curl -fL -o photon/dump/photon-dump-belgium.jsonl.zst \
  https://download1.graphhopper.com/public/europe/belgium/photon-dump-belgium-1.0-latest.jsonl.zst
docker compose run --rm photon-importer   # about 10 minutes
docker compose up -d photon
```

The search API is then at `http://127.0.0.1:2322/api?q=Flagey&lang=fr`.
To update the data, download the dump again and rerun the import.

With the graph built, `docker compose up -d` starts PostgreSQL, OTP and the
API. `http://127.0.0.1:3000/health` tells whether the API reaches both.

The stop index of the search is built from the graph, once OTP runs and
after each graph build:

```sh
docker compose run --rm api node apps/api/src/db/import-stops.ts
```

To stop: `docker compose down`. Add `-v` to also delete the database.

## Services

| Service | Status | Exposed | Notes |
|---|---|---|---|
| `postgres` | Done | `127.0.0.1` only | PostgreSQL 18 |
| `otp` | Done | `127.0.0.1` only | OpenTripPlanner, `--load --serve` |
| `otp-builder` | Done | no | Builds the graph (`--build --save`), `build` profile, run on demand |
| `caddy` | Planned | 80/443 | HTTPS, serves the PWA, proxies `/api` |
| `photon` | Done | `127.0.0.1` only | Photon geocoder, serves the `photon-data` volume |
| `photon-importer` | Done | no | Imports the Photon dump, `build` profile, run on demand |
| `migrate` | Done | no | Applies the database migrations, then exits. The API waits for it |
| `api` | Done | `127.0.0.1` only | Hono, built from `apps/api`, see its README |
| `collector` | From M3 | no | Real-time history |

Planned: downloading the feeds before each build, nightly graph rebuilds and
daily `pg_dump` backups.

## Configuration

All settings are in `.env`, see [`.env.example`](.env.example).

| Variable | Default | Use |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | `spook` | Created on first start only |
| `POSTGRES_PORT` | `5432` | Host port, change it if a local PostgreSQL already uses 5432 |
| `API_PORT` | `3000` | Host port of the API |
| `OTP_VERSION` | `2.10.0` | Image tag of `opentripplanner/opentripplanner` |
| `OTP_PORT` | `8080` | Host port |
| `OTP_DATA_DIR` | `./otp/data` | Feeds, OSM extract, OTP config and `graph.obj` |
| `OTP_SERVE_MEMORY` | `6g` | Java heap when serving |
| `OTP_BUILD_MEMORY` | `10g` | Java heap when building |
| `PHOTON_PORT` | `2322` | Host port of Photon |
| `PHOTON_MEMORY` | `1g` | Java heap when serving |
| `PHOTON_IMPORT_MEMORY` | `4g` | Java heap when importing |

## Measurements

Measured on 2026-12-01 with OTP 2.10.0, on Docker Desktop (Windows, 12 CPUs,
15.6 GB given to Docker). Input: the four GTFS feeds (about 300 MB) and the
OSM France extract of Belgium (827 MB).

| Graph | Build | Peak memory (build) | `graph.obj` |
|---|---|---|---|
| STIB GTFS only, no OSM (test) | 13 s | not measured | 21 MB |
| Belgium | 8 min 36 s, heap 12g | 9.7 GB | 910 MB |

The Belgian graph has 69,197 stops and 29,341 patterns. The build logs 38
errors, all from `InterlineProcessor` (SNCB blocks whose trip times are not
increasing). OTP skips those stay-seated transfers, the rest of the graph is
fine.

| Serving the Belgian graph | Heap 6g | Heap 4g |
|---|---|---|
| Startup (graph load) | 69 s | 66 s |
| Container memory after a few requests | 4.8 GB | 4.3 GB |
| `planConnection`, first request | 1.9 s | 1.5 s |
| `planConnection`, following requests | 0.2 to 0.5 s | 0.25 to 0.4 s |

Trips checked, all with sensible results: Brussels Grand-Place to
Liège-Guillemins (SNCB), Ghent to Charleroi (De Lijn tram then SNCB), Flagey
to Vanderkindere (STIB bus), Namur to Bastogne (SNCB then TEC bus).

What this means for the VPS:

- Serving fits in 8 GB with a 4g heap, next to PostgreSQL, the API and Caddy.
- Building needs about 10 GB. On an 8 GB VPS the graph has to be built
  elsewhere (temporary machine or GitHub Actions) and copied over. With 16 GB
  it can be built on the VPS at night, if `otp` is stopped meanwhile or the
  build heap is lowered. A build with a smaller heap (8g) is still to try.

### Photon

Measured on 2026-12-01 with Photon 1.3.0, same machine, with the Belgian
dump of 2026-11-29 (455 MB compressed) and the languages fr, nl, en and de.

| Photon | Value |
|---|---|
| Import | 9 min 44 s, 5,041,139 documents, heap 4g |
| Peak memory (import) | 3.8 GB |
| Index on disk | 2.0 GB |
| Startup | 7 s |
| Container memory after searches, heap 1g or 2g | about 430 MB |
| Search, first request | 0.35 s |
| Search, following requests | 15 to 60 ms |

Test searches, with `lang` set to the language of the query:

- Addresses with a number are found in Brussels (FR and NL names), Antwerp,
  Ghent and Namur.
- Places are found: Atomium, Grand-Place, CHU de Liège, UZ Leuven, ULB.
- Stations follow the language: "Bruxelles-Midi" in French, "Brussel-Zuid"
  in Dutch. "Brussels South" finds nothing useful, OSM has no English name.
- Typos in one word work ("antwerpn", "Flage"). A whole address with typos
  ("rue haut bruxel") gives poor results.
- Results include a lot of noise to filter in the API: bus stops and
  platforms (our stop index covers them), car sharing, pharmacies or shops
  named after a place.

What this means for the VPS: serving Photon adds about 0.5 GB next to OTP
and 2 GB of disk. The import needs about 4 GB, so like the OTP graph it can
run on the VPS only while there is room, or elsewhere.
