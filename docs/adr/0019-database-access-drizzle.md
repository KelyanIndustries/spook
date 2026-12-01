---
status: Accepted
date: 2026-12-01
deciders: KelyanIndustries
---

# Database access and migrations: Drizzle ORM

## Context and Problem Statement

ADR-0008 chose PostgreSQL and left the migration tool to choose. The first
table arrives with the stop index (ADR-0018). How do we describe the schema,
version its changes and query it from the API?

## Decision Drivers

* Migrations versioned in the repository, as plain SQL that can be read in
  a review.
* Typed queries in TypeScript, in line with the typed API client
  (ADR-0005).
* Raw SQL must stay easy for what an ORM does not cover (`pg_trgm`,
  `unaccent`, partitioning in M3, PostGIS later).
* Works with the `postgres` driver the API already uses, and with Node
  running TypeScript directly (no build step).

## Considered Options

* Drizzle ORM with drizzle-kit
* Plain SQL files with a small runner of our own
* Kysely and its migrations

## Decision Outcome

Chosen option: Drizzle ORM with drizzle-kit.

* The schema is written in TypeScript in `apps/api/src/db/schema.ts`.
  `drizzle-kit generate` writes the SQL migrations into
  `apps/api/drizzle/`, and they are committed.
* What Drizzle can't express (extensions, functions, special indexes) goes
  in custom SQL migrations (`drizzle-kit generate --custom`).
* Migrations run in a one-shot `migrate` service of the docker-compose
  stack. The API waits for it, and doesn't run migrations itself, so it can
  still start and report through `/health` when PostgreSQL is down.
* Queries use Drizzle on top of the `postgres` driver. Raw SQL through
  Drizzle's `sql` tag is fine when it's clearer.

### Consequences

* Good, because queries and results are typed from the schema.
* Good, because migrations are plain SQL files in the repository.
* Bad, because contributors have to learn Drizzle's API.
* Bad, because Drizzle is younger than other tools and still before 1.0,
  so upgrades may bring breaking changes.

### Confirmation

The `migrate` service applies the migrations on a fresh database in the
docker-compose stack, and the API queries the stop index through Drizzle.

## Pros and Cons of the Options

### Plain SQL files with our own runner

* Good, because there is no dependency and nothing to learn.
* Bad, because queries are not typed.
* Bad, because we would maintain the runner ourselves.

### Kysely

* Good, because it is a typed query builder close to SQL.
* Bad, because migrations are written in TypeScript, not SQL, and the
  schema types have to be kept in sync by hand or generated.

## More Information

* Drizzle ORM: <https://orm.drizzle.team/>
* Related: ADR-0008 (PostgreSQL), ADR-0018 (stop index).
