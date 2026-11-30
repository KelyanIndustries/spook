---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Database: PostgreSQL

## Context and Problem Statement

Spook needs to store community reports, the history of real-time observations
(for reliability scores and ghost trips, ADR-0009 and ADR-0011), computed
scores, and maybe user accounts later (ADR-0016).

## Decision Drivers

* Relational data with integrity (reports linked to trips and stops).
* A large volume of real-time observations over time.
* Some geographic queries (reports near a stop), not essential at first.
* Open source, well known, easy to back up on a VPS.

## Considered Options

* PostgreSQL
* SQLite
* MongoDB

## Decision Outcome

Chosen option: PostgreSQL, with the official Docker image.

* PostGIS will be added when the first geographic query appears.
* The observations table will be partitioned by month, with a retention limit
  on raw data. TimescaleDB only if plain partitioning isn't enough.
* Migrations are versioned in the repository. The tool is chosen in M0.

### Consequences

* Good, because one database covers everything.
* Good, because every contributor knows SQL.
* Bad, because real-time history grows quickly. Retention has to be in place
  from M3.

### Confirmation

M0: PostgreSQL runs in docker-compose with daily backups.

## Pros and Cons of the Options

### SQLite

* Good, because there's nothing to operate.
* Bad, because the collector and the API write at the same time, and there's
  no PostGIS.

### MongoDB

* Good, because the schema is flexible.
* Bad, because our data is relational, and the licence (SSPL) is not open
  source.

## More Information

* PostGIS: <https://postgis.net/>
