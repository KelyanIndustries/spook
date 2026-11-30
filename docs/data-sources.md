# Data sources

See [ADR-0015](adr/0015-open-data-sources-and-attribution.md).

Last checked: 2026-11-30.

## Belgian Mobility Open Data Portal

The four operators (SNCB/NMBS, TEC, STIB/MIVB, De Lijn) publish their data
through one platform run by the Belgian Mobility Company (BMC):
<https://data.belgianmobility.io/>. The old STIB portal
(opendata.stib-mivb.be) now redirects there.

Terms of use: <https://data.belgianmobility.io/en/terms.html>
(effective 1 January 2026).

- Licence: CC BY 4.0, commercial reuse allowed. Each operator remains the
  licensor of its own data, BMC only runs the platform.
- Required attribution: `Source: [PTO Name] – Open Data – [Date of dataset update]`.
  If the data is modified: `Contains data originally published by [PTO Name], modified by [User Name].`
- Access tiers:

  | Tier | Registration | Quota |
  |---|---|---|
  | Anonymous | No | 100 requests/day, 10/minute |
  | Standard | Yes (free) | 12,000 requests/day, 500/minute |
  | Gold | Service agreement | On request, may be paid |

- API keys are personal and may not be shared. The production server needs
  its own Standard key, stored in `.env`.
- No guarantee on accuracy or availability (CC BY 4.0 disclaimer).

API base URL: `https://api-management-discovery-production.azure-api.net/api`

## Timetables (GTFS)

| Operator | Endpoint | Size on 2026-11-30 |
|---|---|---|
| SNCB/NMBS | `/gtfs/feed/nmbssncb/static` | ~8 MB |
| TEC | `/gtfs/feed/tec/static` | ~96 MB |
| STIB/MIVB | `/gtfs/feed/stibmivb/static` | ~14 MB |
| De Lijn | `/gtfs/feed/delijn/static` | ~182 MB |

All four download without a key.

## Real-time

| Operator | GTFS-RT feeds | Notes |
|---|---|---|
| SNCB/NMBS | trip updates, alerts | |
| TEC | trip updates, vehicle positions, alerts | Also available as SIRI |
| De Lijn | trip updates, alerts | |
| STIB/MIVB | none | Separate feeds for waiting times and vehicle positions (`/datasets/stibmivb/rt/...`). Needs an adapter. |

Endpoints follow the pattern
`/gtfs/feed/{operator}/rt/{trip-update|alert|vehicle-position}`. BMC also
generates SIRI 2.1 feeds from the GTFS-RT, refreshed about every 30 seconds.

Polling every 30 seconds is far above the anonymous quota, so real-time needs
a Standard key, and maybe the Gold tier later.

## Open points

- SNCB licence: the national access point (transportdata.be) still lists the
  SNCB GTFS as "Other (Non-Commercial)", while the BMC terms say CC BY 4.0 for
  all operators. Spook is non-commercial, so it's fine for now. It matters if
  a commercial licence of Spook is ever offered (ADR-0002). To clarify with
  gtfs@sncb.be.
- Check that publishing community data under ODbL (ADR-0002) is compatible
  with the CC BY 4.0 attribution requirements.

Contacts listed on transportdata.be: SNCB gtfs@sncb.be, TEC donnees@letec.be,
De Lijn data@delijn.be.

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
