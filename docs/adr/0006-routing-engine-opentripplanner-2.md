---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Routing engine: OpenTripPlanner 2

## Context and Problem Statement

Spook needs multimodal journey planning (walking, trains, buses, trams, metro)
across four operators, with real-time updates and the ability to exclude
lines, trips and stops in each request. Writing our own routing engine is out
of the question.

## Decision Drivers

* Multimodal planning over several GTFS feeds.
* GTFS-RT support.
* Filtering per request (banned routes and trips), needed for exclusions.
* Open source, self-hosted, maintained.
* Fits on one VPS for Belgium.

## Considered Options

* OpenTripPlanner 2 (OTP2)
* MOTIS
* Navitia
* A third-party API (Google, HERE, operator APIs)

## Decision Outcome

Chosen option: OpenTripPlanner 2, through its GTFS GraphQL API.

* Input: the GTFS feeds of the four operators (ADR-0015) and an OpenStreetMap
  extract of Belgium for walking.
* Real-time: GTFS-RT updaters for SNCB and TEC (ADR-0009).
* The graph is built separately (`--build --save`) and loaded by the serving
  container (`--load --serve`). It's rebuilt at night or when feeds change.
* Only the Spook API talks to OTP. It's not exposed publicly.

### Consequences

* Good, because OTP is mature and used in production by many agencies.
* Good, because the OTP2 router is fast.
* Good, because routes, agencies and trips can be banned per request.
* Bad, because OTP2 doesn't support banning stops like OTP1 did. ADR-0007
  describes the workaround.
* Bad, because it's a Java application that needs a lot of memory. We guess
  4 to 8 GB for Belgium, to be measured in M0. Building the graph needs more
  than serving it.
* Bad, because the `plan` query is deprecated in favour of `planConnection`,
  and we need to check which filters each one supports.

### Confirmation

M0: the Belgian graph builds and is served on the target VPS size. Memory use
and response times are written down in `infra/README.md`.

## Pros and Cons of the Options

### MOTIS

* Good, because it's very fast and lighter to run.
* Bad, because the community is smaller, and per-request exclusions would need
  to be investigated.

### Navitia

* Good, because it has many features and is used in France.
* Bad, because it's heavy to operate and evolves slowly.

### Third-party APIs

* Good, because there's nothing to host.
* Bad, because we can't control exclusions, which is what Spook is built
  around. There are also costs and usage terms to deal with.

## More Information

* OTP2 docs: <https://docs.opentripplanner.org/>
* GTFS GraphQL API: <https://docs.opentripplanner.org/api/dev-2.x/graphql-gtfs/>
* Worth revisiting if MOTIS turns out to be much cheaper to run with the same
  filtering options.
