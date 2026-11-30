---
status: Proposed
date: 2026-11-30
deciders: KelyanIndustries
---

# Ghost trip detection

## Context and Problem Statement

A ghost trip ("bus fantôme") is a trip in the timetable that doesn't actually
run, and usually isn't marked as cancelled either. For operators that publish
GTFS-RT, one sign of it is a scheduled trip that never shows up in the
real-time feed.

The difficulty is that some feeds don't cover every trip or route. Missing
real-time data doesn't always mean the bus didn't run.

## Considered Options

* Detect afterwards: once the trip's time has passed, compare the timetable
  with what was observed
* Detect live, while the trip should be running
* Rely only on community reports

## Decision Outcome (proposed)

Start with detection afterwards. It's simpler and enough to feed the
reliability score (ADR-0010). Live warnings ("this bus hasn't shown up yet")
could come later.

Principle: for each service day, compare the trips that should have run
(static GTFS) with the trips seen in the collector's history (ADR-0009). A
missing trip only counts as a signal on routes where the feed is normally
complete.

Open questions:

* How complete are the SNCB and TEC feeds, route by route? We need a couple of
  weeks of collected data to know.
* How do we combine this signal with "did not run" reports?

### Confirmation

Accepted once the coverage of the feeds has been measured (after M3).

## More Information

* Related: ADR-0009, ADR-0010.
