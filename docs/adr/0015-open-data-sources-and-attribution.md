---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Open data sources and attribution

## Context and Problem Statement

Spook depends entirely on data from four operators and OpenStreetMap. Each
source has its own licence, terms, access method (open download,
registration, API key) and attribution rules. We need a way to stay compliant
and keep sources easy to update.

## Decision Outcome

* Every source is listed in [data-sources.md](../data-sources.md) with its
  URL, format, terms, access method, update frequency and attribution text.
  The terms of each source have to be read and confirmed before it's used in
  production.
* Feeds are looked up on the Belgian National Access Point for transport data
  (transportdata.be) where possible.
* Feed URLs are in configuration. API keys are only in `.env` (ADR-0013).
* The graph builder records which feed versions were used (download date and
  checksum).
* The app has a "Data sources" screen with attributions in FR, NL and EN, and
  the README says Spook isn't affiliated with any operator.
* OpenStreetMap is credited with "© OpenStreetMap contributors" on the map.
* Operator logos are not used without permission. Line colours from GTFS
  (`route_color`) are fine.

### Consequences

* Good, because licence problems are found before launch.
* Bad, because some terms may restrict what we do (rate limits, commercial
  use, redistributing derived data). Publishing community data under ODbL
  (ADR-0002) has to be checked against them.

### Confirmation

Before v1, every source in `data-sources.md` is marked as verified.

## More Information

* transportdata.be: <https://www.transportdata.be/>
* OSM copyright: <https://www.openstreetmap.org/copyright>
