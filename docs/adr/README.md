# Architecture Decision Records

An Architecture Decision Record (ADR) describes one significant decision: the
context, the options we looked at, what we chose and what it implies. It's how
we keep track of why things are the way they are.

We use the [MADR 4](https://adr.github.io/madr/) format, see
[template.md](template.md).

## When to write one

When a decision:

- is hard or expensive to undo (framework, database, licence, data model),
- affects several parts of the system or several contributors,
- was debated, or would surprise someone new to the project.

Small local choices don't need an ADR.

## Process

1. Copy `template.md` to `NNNN-short-title.md` with the next free number.
2. Set the status to `Proposed` and open a pull request
   (`docs(adr): propose ...`). Discussion happens on the PR.
3. Once agreed, set the status to `Accepted` and merge.
4. Accepted ADRs are not edited afterwards. To change a decision, write a new
   ADR and mark the old one as `Superseded by ADR-NNNN`.

Statuses: `Proposed`, `Accepted`, `Rejected`, `Deprecated`,
`Superseded by ADR-NNNN`.

## Index

| # | Title | Status |
|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [0002](0002-license-agpl-trademark-cla.md) | Licence: AGPL-3.0, trademark policy and CLA | Accepted |
| [0003](0003-monorepo-with-pnpm-workspaces.md) | Monorepo with pnpm workspaces | Accepted |
| [0004](0004-frontend-expo-router-pwa-first.md) | Front-end: Expo + Expo Router, PWA first | Accepted |
| [0005](0005-api-framework-hono.md) | API framework: Hono | Accepted |
| [0006](0006-routing-engine-opentripplanner-2.md) | Routing engine: OpenTripPlanner 2 | Accepted |
| [0007](0007-exclusion-strategy.md) | Exclusion strategy (lines, trips, stops) | Proposed |
| [0008](0008-database-postgresql.md) | Database: PostgreSQL | Accepted |
| [0009](0009-realtime-ingestion-gtfs-rt.md) | Real-time ingestion (GTFS-RT) | Accepted |
| [0010](0010-community-reports-and-reliability-score.md) | Community reports and reliability score | Proposed |
| [0011](0011-ghost-trip-detection.md) | Ghost trip detection | Proposed |
| [0012](0012-i18n-fr-nl-en.md) | Internationalisation: FR, NL, EN | Accepted |
| [0013](0013-deployment-docker-compose-vps.md) | Deployment: docker-compose on a VPS | Accepted |
| [0014](0014-conventional-commits-and-branching.md) | Conventional Commits and trunk-based branching | Accepted |
| [0015](0015-open-data-sources-and-attribution.md) | Open data sources and attribution | Accepted |
| [0016](0016-user-accounts-and-privacy.md) | User accounts and privacy | Proposed |
| [0017](0017-linting-and-formatting-biome.md) | Linting and formatting: Biome | Accepted |
| [0018](0018-search-stops-and-places.md) | Search for stops and places: own stop index and Photon | Accepted |
| [0019](0019-database-access-drizzle.md) | Database access and migrations: Drizzle ORM | Accepted |
| [0020](0020-styling-stylesheet-and-tokens.md) | Styling: React Native StyleSheet with design tokens | Accepted |
