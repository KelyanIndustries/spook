# Data sources

See [ADR-0015](adr/0015-open-data-sources-and-attribution.md). Nothing in the
"Terms" column has been checked yet: each source's terms of use have to be
read before using it in production. Official feeds can be found on the
Belgian National Access Point: <https://www.transportdata.be/>.

## Timetables (GTFS)

| Operator | Access | Terms | Attribution |
|---|---|---|---|
| SNCB/NMBS | Public download | to check | to check |
| TEC | Open data portal, registration may be needed | to check | to check |
| STIB/MIVB | Open data portal (opendata.stib-mivb.be), account may be needed | to check | to check |
| De Lijn | De Lijn open data portal, API key | to check | to check |

## Real-time

| Operator | Format | Access | When |
|---|---|---|---|
| SNCB/NMBS | GTFS-RT | Public | M3 |
| TEC | GTFS-RT | Registration or key, to check | M3 |
| De Lijn | GTFS-RT | API key | Later |
| STIB/MIVB | Own waiting-times API | Account | Later, needs an adapter |

The iRail community API is another possible source for SNCB.

## Map and street network

| Source | Use | Licence | Attribution |
|---|---|---|---|
| OpenStreetMap, Belgium extract (e.g. Geofabrik) | Walking network in the OTP graph | ODbL | © OpenStreetMap contributors |
| Map tiles (provider to choose, possibly self-hosted) | Map display | Depends on provider | Provider and OSM |

## Spook's own data

| Data | Licence |
|---|---|
| Aggregated, anonymised reports | ODbL 1.0, after M4 |
| Reliability scores | ODbL 1.0, after M5 |

## To check for each source before v1

- Terms read and saved (date and link)
- Restrictions on commercial use
- Whether derived data can be redistributed (matters for the ODbL publication)
- Attribution text added to the app in FR, NL and EN
- API key in the server `.env` and listed in `.env.example`
