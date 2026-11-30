---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Real-time ingestion (GTFS-RT)

## Context and Problem Statement

Real-time data is used for two things:

1. Routing: itineraries should take current delays and cancellations into
   account.
2. History: reliability scores (ADR-0010) and ghost trip detection (ADR-0011)
   need a record of what actually ran.

OTP handles the first one but keeps no history.

## Operators

| Operator | GTFS-RT | MVP |
|---|---|---|
| SNCB/NMBS | Yes | Yes |
| TEC | Yes, registration may be needed | Yes |
| De Lijn | Yes, with an API key | Later |
| STIB/MIVB | No GTFS-RT, a separate waiting-times API | Later, needs an adapter |

Details in [data-sources.md](../data-sources.md).

## Considered Options

* OTP updaters for routing, plus a separate collector for history
* A collector that is the only consumer and serves the feed to OTP
* OTP only, no history

## Decision Outcome

Chosen option: OTP updaters for routing, plus a separate collector for
history.

* OTP polls the GTFS-RT feeds with its built-in updaters.
* A small collector service (`apps/collector`, from M3) polls the same feeds
  and writes observations into PostgreSQL.
* If polling every feed twice becomes a problem, the collector can become the
  only consumer and serve a cached feed to OTP.

### Consequences

* Good, because both pieces stay simple and OTP is configured in the standard
  way.
* Good, because the collector can later handle sources that aren't GTFS-RT
  (STIB).
* Bad, because each feed is polled twice.

### Confirmation

M3: the collector runs for a week without gaps.

## More Information

* GTFS-RT reference: <https://gtfs.org/realtime/reference/>
* OTP updaters: <https://docs.opentripplanner.org/en/latest/UpdaterConfig/>
