# Glossary

| Term | FR | NL | Meaning |
|---|---|---|---|
| GTFS | | | General Transit Feed Specification: standard format (a zip of CSV files) for timetables, stops and routes. |
| GTFS-RT | | | GTFS Realtime: live delays, cancellations, vehicle positions and alerts. |
| Operator | Opérateur | Vervoersmaatschappij | SNCB/NMBS, TEC, STIB/MIVB, De Lijn. |
| Route / line | Ligne | Lijn | A line as shown to travellers, e.g. TEC 12. `routes.txt` in GTFS. |
| Trip | Course | Rit | One run of a line at a given time, e.g. the 07:42 departure. `trips.txt` in GTFS. |
| Stop | Arrêt | Halte | Where vehicles stop. In GTFS it can be a single platform inside a station. |
| Service day | Jour d'exploitation | Dienstdag | The operating day a trip belongs to. It can go past midnight. |
| Itinerary | Itinéraire | Reisweg | A complete journey from A to B. |
| Leg | Étape | Deeltraject | Part of an itinerary: a walk, or a ride on one trip. |
| Exclusion | Exclusion | Uitsluiting | A line, trip or stop the user doesn't want to use, temporarily or permanently. |
| Ban | | | OTP's way of ignoring routes or trips in a query. |
| Ghost trip | Bus fantôme | Spookrit | A scheduled trip that doesn't actually run, usually without being cancelled. |
| Report | Signalement | Melding | Something a traveller tells us: didn't run, late, disruption. |
| Reliability score | Score de fiabilité | Betrouwbaarheidsscore | How likely a trip is to run as planned. |
| OTP | | | OpenTripPlanner, the routing engine. |
| Graph | Graphe | Graaf | OTP's prebuilt data, combining GTFS and OSM. |
| PWA | | | Progressive Web App: a website you can install on your phone like an app. |
| NAP | Point d'accès national | Nationaal toegangspunt | National access point for transport data (transportdata.be). |
