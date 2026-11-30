# Spook

Public transport journey planner for Belgium (SNCB/NMBS, TEC, STIB/MIVB,
De Lijn) that lets you exclude the lines, trips and stops you no longer trust.

FR: Planificateur d'itinéraires en transport en commun pour la Belgique.
NL: Routeplanner voor het openbaar vervoer in België.

Status: early design phase, no application code yet. See the
[roadmap](docs/roadmap.md) and the [architecture decisions](docs/adr/).

## Why

Journey planners regularly suggest a bus that doesn't run anymore, is late
every day, or skips a stop. If you know that, there is no way to tell the
planner, and no way to get an alternative.

## What Spook does

From a suggested itinerary you can exclude:

- a line (e.g. TEC bus 12),
- a specific trip (e.g. the 07:42 departure of line 12),
- a stop,

for this search only, for a limited time, or permanently. Spook then computes
the journey again without them.

Planned later:

- real-time data (GTFS-RT) for SNCB and TEC, other operators afterwards,
- community reports ("did not run", disruptions),
- a reliability score per trip,
- detection of ghost trips: scheduled trips that never appear in real-time data.

The app will be available in French, Dutch and English.

## Architecture

```mermaid
flowchart LR
  U[PWA<br/>Expo + Expo Router] --> API[Spook API<br/>Node + Hono]
  API -->|GraphQL plan + exclusions| OTP[OpenTripPlanner 2]
  API --> DB[(PostgreSQL)]
  RT[GTFS-RT collector] --> DB
  OTP <-->|GTFS + GTFS-RT| FEEDS[(Operator open data)]
  RT <--> FEEDS
```

Details in [docs/architecture.md](docs/architecture.md).

| Layer | Choice | Decision |
|---|---|---|
| Monorepo | pnpm workspaces | [ADR-0003](docs/adr/0003-monorepo-with-pnpm-workspaces.md) |
| Front-end | Expo + Expo Router + TypeScript, PWA first | [ADR-0004](docs/adr/0004-frontend-expo-router-pwa-first.md) |
| API | Node.js + Hono | [ADR-0005](docs/adr/0005-api-framework-hono.md) |
| Routing | OpenTripPlanner 2 | [ADR-0006](docs/adr/0006-routing-engine-opentripplanner-2.md) |
| Database | PostgreSQL | [ADR-0008](docs/adr/0008-database-postgresql.md) |
| Hosting | docker-compose on a VPS | [ADR-0013](docs/adr/0013-deployment-docker-compose-vps.md) |

## Repository layout

```
apps/web         Expo PWA
apps/api         Hono API
packages/shared  Shared TypeScript types and API client
infra/           docker-compose, OpenTripPlanner config
docs/            Architecture, ADRs, roadmap, backlog
```

## Contributing

Code, translations, data quality reports and design are all welcome. Please
read [CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md).

## Licence

- Code: [GNU AGPL-3.0](LICENSE). If you run a modified version as a public
  service, you have to publish its source code.
- Name and logo: not covered by the AGPL, see the
  [trademark policy](TRADEMARK.md). Forks have to use another name.
- Community data (reports, scores): planned under
  [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Reasoning in [ADR-0002](docs/adr/0002-license-agpl-trademark-cla.md).

## Data sources

Spook uses open data published by the Belgian operators and OpenStreetMap.
Each source has its own terms, listed in
[docs/data-sources.md](docs/data-sources.md). Spook is an independent project
and is not affiliated with SNCB/NMBS, TEC, STIB/MIVB or De Lijn.
