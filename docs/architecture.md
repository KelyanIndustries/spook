# Architecture

Target architecture. Nothing is implemented yet, the decisions are in the
[ADRs](adr/). Diagrams loosely follow the [C4 model](https://c4model.com/).

## System context

```mermaid
flowchart TB
  traveller([Traveller])
  spook[Spook]
  operators[(Operators open data<br/>SNCB/NMBS, TEC, STIB/MIVB, De Lijn<br/>GTFS + GTFS-RT)]
  osm[(OpenStreetMap<br/>Belgium extract)]
  tiles[(Map tiles)]

  traveller -->|plans journeys, excludes lines/trips/stops,<br/>reports problems| spook
  spook -->|timetables and real-time| operators
  spook -->|street network for walking| osm
  traveller -->|map display| tiles
```

## Containers

```mermaid
flowchart LR
  subgraph client[Device]
    web[PWA<br/>Expo + Expo Router<br/>apps/web]
    store[(Local storage<br/>exclusions)]
    web --- store
  end

  subgraph vps[VPS, docker-compose]
    caddy[Caddy<br/>HTTPS + static PWA]
    api[Spook API<br/>Hono, apps/api]
    otp[OpenTripPlanner 2<br/>internal]
    builder[otp-builder<br/>nightly graph build]
    collector[Collector<br/>GTFS-RT history]
    db[(PostgreSQL)]
  end

  feeds[(GTFS / GTFS-RT feeds)]

  web -->|HTTPS, typed client| caddy --> api
  api -->|GraphQL plan + bans| otp
  api --> db
  collector --> db
  collector -->|poll| feeds
  otp -->|real-time updaters| feeds
  builder -->|download GTFS + OSM| feeds
  builder -->|graph| otp
```

| Container | Role | ADR |
|---|---|---|
| PWA | UI, exclusions stored locally, translations, map | [0004](adr/0004-frontend-expo-router-pwa-first.md), [0012](adr/0012-i18n-fr-nl-en.md), [0016](adr/0016-user-accounts-and-privacy.md) |
| API | Validates requests, applies exclusions, adds scores and reports | [0005](adr/0005-api-framework-hono.md), [0007](adr/0007-exclusion-strategy.md) |
| OTP | Routing and real-time delays | [0006](adr/0006-routing-engine-opentripplanner-2.md) |
| Collector | Keeps real-time history | [0009](adr/0009-realtime-ingestion-gtfs-rt.md) |
| PostgreSQL | Reports, observations, scores | [0008](adr/0008-database-postgresql.md) |
| Caddy | HTTPS, routing, static files | [0013](adr/0013-deployment-docker-compose-vps.md) |

## Planning with exclusions

```mermaid
sequenceDiagram
  actor T as Traveller
  participant W as PWA
  participant A as Spook API
  participant O as OTP2
  participant D as PostgreSQL

  T->>W: Search A to B
  W->>A: plan(from, to, time, exclusions)
  A->>A: drop expired exclusions
  A->>O: plan with banned routes and trips
  O-->>A: itineraries
  A->>A: remove itineraries using excluded stops
  A->>D: scores and recent reports
  A-->>W: itineraries
  T->>W: Exclude this line
  W->>W: save the exclusion locally
  W->>A: plan again with the new exclusion
```

Stops are filtered in the API because OTP2 can't ban them, see
[ADR-0007](adr/0007-exclusion-strategy.md).

## Real-time history and ghost trips

1. The collector polls the SNCB and TEC GTFS-RT feeds and stores what it sees.
2. A nightly job compares the trips that should have run with the ones that
   were seen ([ADR-0011](adr/0011-ghost-trip-detection.md)).
3. Scores are computed from that and from community reports
   ([ADR-0010](adr/0010-community-reports-and-reliability-score.md)).

## Other points

* Privacy: exclusions stay on the device, no tracking
  ([ADR-0016](adr/0016-user-accounts-and-privacy.md)).
* Data licences: [data-sources.md](data-sources.md).
* Time zone: everything related to service days uses `Europe/Brussels`.
* IDs: OTP feed-scoped IDs (`FEED:id`). A readable label is stored next to
  each exclusion in case the ID disappears.
