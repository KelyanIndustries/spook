---
status: Proposed
date: 2026-11-30
deciders: KelyanIndustries
---

# Community reports and reliability score

## Context and Problem Statement

Operator data is often wrong precisely when a trip is scheduled but doesn't
run, and there's no real-time data to show it. Travellers notice. We want to
let them report it and combine those reports with real-time history into a
reliability score per trip.

This ADR only sets the direction. The details depend on real data we don't
have yet.

## Considered Options

* Combine real-time history and community reports
* Community reports only
* Real-time data only

## Decision Outcome (proposed)

Combine both. Real-time data alone misses ghost trips on operators without
GTFS-RT, and reports alone are easy to manipulate.

Constraints we already agree on:

* Reporting takes one or two taps from the itinerary.
* A score is always shown with its basis ("ran 14 times out of 20 this
  month"), never as a bare number.
* No score is shown when there isn't enough data.
* Reports are anonymous to other users (ADR-0016).
* Aggregated data is published under ODbL (ADR-0002), raw reports are not.

Open questions:

* Which report types? Probably "did not run", "late", "disruption" and "ran
  OK" to start.
* How do we limit spam and manipulation? Rate limiting at least. Whether
  reporting needs an account is linked to ADR-0016.
* How is the score calculated? To be decided once we have a few weeks of
  real-time history (M3).

### Confirmation

Accepted at the start of M4, after M3 has produced real-time history.

## More Information

* Related: ADR-0009, ADR-0011, ADR-0016.
