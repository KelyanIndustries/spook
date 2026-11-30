---
status: Proposed
date: 2026-11-30
deciders: KelyanIndustries
---

# Exclusion strategy (lines, trips, stops)

## Context and Problem Statement

Exclusions are the main feature of Spook. Someone who knows a bus never comes
should be able to exclude it and get an alternative. We need to decide how an
exclusion is represented and how it's applied to OpenTripPlanner queries
(ADR-0006).

What we know:

* Three kinds of target: a line, a trip (one departure), a stop.
* Two lifetimes: temporary (expires) and permanent.
* OTP2 can ban routes and trips in a request. It doesn't support banning
  stops: the `stops` and `stopsHard` fields still exist in the GraphQL schema
  but are ignored.
* GTFS IDs can change when operators publish a new feed, especially trip IDs.

## Considered Options

1. Use OTP's native bans for lines and trips.
2. Filter in the API: ask OTP for more itineraries than needed and drop those
   that use an excluded stop.
3. Use penalties instead of bans (OTP's `unpreferred` routes), as a soft
   exclusion.
4. Rewrite the graph or GTFS per user. Not realistic.

## Decision Outcome (proposed)

* Lines and trips: native OTP bans (option 1).
* Stops: filtering in the API (option 2), dropping itineraries that board or
  alight at an excluded stop. Passing through without stopping is fine.
  If too few itineraries are left, the user is told the results may be
  incomplete.

Open questions:

* Which filters does `planConnection` support compared to `plan`, in the OTP
  version we deploy?
* How often does filtering leave too few results? If it's often, we could
  re-query while banning the routes used at that stop, but that might exclude
  too much.
* How do we keep a "this departure every weekday" exclusion stable when trip
  IDs change? Probably by storing route, stop and departure time and finding
  the trip again at query time.

### Consequences

* Good, because line and trip exclusions are exact and cost nothing extra.
* Good, because the logic sits in the API and can be tested without the UI.
* Bad, because stop exclusion is approximate and needs larger OTP queries.

### Confirmation

A spike at the start of M2 answers the open questions on about twenty real
journeys. This ADR is then accepted or replaced.

## More Information

* OTP GraphQL `InputBanned`:
  <https://docs.opentripplanner.org/api/dev-2.x/graphql-gtfs/>
* Related: ADR-0006, ADR-0016 (where exclusions are stored).
