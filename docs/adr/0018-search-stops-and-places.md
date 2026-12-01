---
status: Accepted
date: 2026-12-01
deciders: KelyanIndustries
---

# Search for stops and places: own stop index and self-hosted Photon

## Context and Problem Statement

To plan a journey, travellers type where they leave from and where they go:
a stop ("Flagey", "Bruxelles-Midi"), an address ("Rue Haute 12, Bruxelles")
or a place ("ULB", "CHU Liège"). The search box must suggest results while
they type, in French, Dutch and English, and only in Belgium. Which service
answers these searches?

## Decision Drivers

* Autocomplete while typing, tolerant to typos and missing accents.
* Stops as published by the operators, with their GTFS ids (ADR-0012), since
  exclusions and planning work on them.
* Addresses and places (stations, hospitals, universities...) in FR/NL/EN.
* Privacy: people often type their home address (ADR-0016).
* Self-hosted, open source, fits on the VPS next to OTP (ADR-0013).
* The same setup in dev, on the developer's Docker.

## Considered Options

* Own stop index in PostgreSQL, plus self-hosted Photon for addresses and
  places
* OTP's stop search, plus Photon
* Public Nominatim or public Photon
* Pelias
* A commercial geocoder (Google, Mapbox, MapTiler...)
* BeSt Address (the Belgian address register) in PostgreSQL

## Decision Outcome

Chosen option: "own stop index in PostgreSQL, plus self-hosted Photon",
behind one `GET /search` route of the Spook API.

* Stops: the API builds an index of the stops from the four GTFS feeds in
  PostgreSQL. Quays and platforms are grouped into one result per station
  or stop name. Search uses `pg_trgm` and `unaccent` for typos and accents.
  The index is rebuilt with the OTP graph, from the same feeds.
* Addresses and places: [Photon](https://github.com/komoot/photon), an open
  source geocoder built on OpenStreetMap and made for autocomplete. It runs
  as a service in the docker-compose stack, in dev and in production, and
  is not exposed publicly. Its data is imported from the Belgian extract
  that GraphHopper publishes every week.
* The API calls both, merges the results (stops first), and returns them
  in the user's language. The front-end only knows `/search`, so the
  geocoder can be replaced without touching the app.
* Search terms are not logged.

### Consequences

* Good, because no search leaves our servers.
* Good, because stops keep their operator names and GTFS ids.
* Good, because Photon handles addresses and places in FR, NL and EN, with
  typo tolerance and a location bias.
* Bad, because there is one more Java service to run, next to OTP, on a
  VPS that is already short on memory (see `infra/README.md`).
* Bad, because we maintain a stop index and its rebuild ourselves.
* Bad, because OSM address coverage in Belgium may have gaps. BeSt Address
  is the fallback if it does.

### Confirmation

A spike in M1 runs Photon in the docker-compose stack with the Belgian
extract and writes down in `infra/README.md`:

* import time, disk and memory used,
* answers for a list of test searches (addresses in Brussels, Flanders and
  Wallonia, places, typos, FR and NL names),
* response times.

The ADR becomes Accepted if Photon fits next to OTP on an 8 GB VPS, or on
the next size up.

### Spike results (2026-12-01)

Measured with Photon 1.3.0 and the Belgian dump of 2026-11-29, details in
`infra/README.md`:

* Import: about 10 minutes, 3.8 GB of memory at peak, 2 GB on disk.
* Serving: about 430 MB with a 1g heap, so it fits next to OTP on an 8 GB
  VPS. Searches answer in 15 to 60 ms.
* Addresses with a number and places are found in French and Dutch. Station
  names follow the language. Typos in one word are handled.
* The API has to filter the noise: OSM bus stops and platforms (our stop
  index covers them), and small amenities or shops named after a place.
* English names are rare in OSM ("Brussels South" finds nothing), so the
  stop index matters for English users.

## Pros and Cons of the Options

### OTP's stop search

Tested on 2026-12-01 with the Belgian graph (`stops(name: ...)` in the GTFS
GraphQL API).

* Good, because there is nothing to build: about 0.1 s per search.
* Bad, because it is a plain substring match: no typo tolerance ("flagy"
  finds nothing) and no ranking.
* Bad, because it returns one result per quay: "Flagey" gives about ten
  "FLAGEY" stops.

### Public Nominatim or public Photon

* Good, because there is nothing to host.
* Bad, because Nominatim's usage policy allows one request per second and
  forbids autocomplete.
* Bad, because the public Photon has no guarantee and is meant for fair use.
* Bad, because the searches of our users go to a third party.

### Pelias

* Good, because it is complete and can import OSM, OpenAddresses and our
  GTFS stops.
* Bad, because it is about ten services with Elasticsearch, too heavy for
  one VPS.

### Commercial geocoder

* Good, because the results are good and there is nothing to host.
* Bad, because of the cost, API keys and usage terms (some require their
  own map).
* Bad, because the searches of our users go to a third party.

### BeSt Address in PostgreSQL

* Good, because it is the official, complete register of Belgian addresses,
  in FR, NL and DE, as open data.
* Bad, because it has no places, only addresses.
* Bad, because we would build the address search ourselves.

## More Information

* Photon: <https://github.com/komoot/photon>, code under Apache 2.0, Java 21
  with an embedded OpenSearch. No official Docker image: it runs with the
  release jar on a Java 21 image.
* Belgian extract: <https://download1.graphhopper.com/public/europe/belgium/>,
  a JSON dump of about 455 MB (2026-11-30), updated about every week. There
  is no ready database for Belgium, so the dump is imported locally.
* OSM data is under ODbL: the attribution goes on the "Data sources" screen
  (ADR-0015).
* Related: ADR-0006 (OTP), ADR-0008 (PostgreSQL), ADR-0012 (i18n),
  ADR-0016 (privacy).
