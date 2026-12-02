import type { stops } from "../db/schema.ts";

/** A station as returned by OTP's GTFS GraphQL API. */
export interface OtpStation {
  gtfsId: string;
  name: string;
  lat: number;
  lon: number;
  vehicleMode: string | null;
}

/** A stop (quay, platform, pole) as returned by OTP's GTFS GraphQL API. */
export interface OtpStop extends OtpStation {
  parentStation: { gtfsId: string } | null;
}

export type StopRow = typeof stops.$inferInsert;

/** Stops with the same name further apart than this are kept apart. */
const MAX_GROUP_DISTANCE_M = 500;

/**
 * A platform number at the end of a name: "Brussel Zuid perron 2",
 * "BERTRIX Gare - Quai 1", "Antwerpen Diamant Metro Perron A". Travellers
 * search for the place, not the platform.
 */
const PLATFORM_SUFFIX = /[\s-]+(?:perron|quai)\s+(?:\d{1,2}[a-z]?|[a-z])$/i;

/** A station with its served stops, or a stop without a station. */
interface Candidate {
  place: OtpStation;
  isStation: boolean;
  members: OtpStop[];
}

/**
 * Builds the rows of the stop index (ADR-0018). Stations and stops without
 * a station that share a name, once the platform number is removed, and
 * stand close together become one row: the platforms of a bus station, or
 * the metro station and the bus and tram stops of GARE DU MIDI. Stops that
 * no route serves (no mode) are left out, and so are stations left without
 * any stop.
 */
export function groupStops(
  stations: readonly OtpStation[],
  allStops: readonly OtpStop[],
): StopRow[] {
  const served = allStops.filter((stop) => stop.vehicleMode !== null);
  const children = new Map<string, OtpStop[]>();
  const orphans: OtpStop[] = [];
  for (const stop of served) {
    if (stop.parentStation) {
      const list = children.get(stop.parentStation.gtfsId) ?? [];
      list.push(stop);
      children.set(stop.parentStation.gtfsId, list);
    } else {
      orphans.push(stop);
    }
  }

  // Stations first, so that a group made with a station is named and
  // placed after it.
  const candidates: Candidate[] = [];
  for (const station of stations) {
    const members = children.get(station.gtfsId);
    if (members) candidates.push({ place: station, isStation: true, members });
  }
  for (const stop of [...orphans].sort(byId)) {
    candidates.push({ place: stop, isStation: false, members: [stop] });
  }

  const byName = new Map<string, Candidate[]>();
  for (const candidate of candidates) {
    const { gtfsId, name } = candidate.place;
    const key = `${feedOf(gtfsId)}|${baseName(name).toLowerCase()}`;
    const list = byName.get(key) ?? [];
    list.push(candidate);
    byName.set(key, list);
  }

  const rows: StopRow[] = [];
  for (const sameName of byName.values()) {
    for (const group of clusterByDistance(sameName)) {
      const [first] = group as [Candidate, ...Candidate[]];
      const members = group.flatMap((candidate) => candidate.members);
      const station = group.find((candidate) => candidate.isStation)?.place;
      rows.push({
        id: first.place.gtfsId,
        name: baseName(first.place.name),
        lat: station?.lat ?? mean(members.map((stop) => stop.lat)),
        lon: station?.lon ?? mean(members.map((stop) => stop.lon)),
        feed: feedOf(first.place.gtfsId),
        modes: modesOf(members),
        stopIds: members.map((stop) => stop.gtfsId).sort(),
      });
    }
  }
  return rows;
}

/** The name without its platform number: "Brussel Zuid perron 2" → "Brussel Zuid". */
export function baseName(name: string): string {
  return name.replace(PLATFORM_SUFFIX, "").trim() || name.trim();
}

/** The feed id is the prefix OTP adds to every GTFS id, e.g. "sncb". */
export function feedOf(gtfsId: string): string {
  return gtfsId.slice(0, gtfsId.indexOf(":"));
}

/** Each candidate joins the first group whose first one is close enough. */
function clusterByDistance(list: readonly Candidate[]): Candidate[][] {
  const groups: Candidate[][] = [];
  for (const candidate of list) {
    const group = groups.find(
      ([first]) =>
        first &&
        distanceM(first.place, candidate.place) <= MAX_GROUP_DISTANCE_M,
    );
    if (group) group.push(candidate);
    else groups.push([candidate]);
  }
  return groups;
}

/** Equirectangular approximation, precise enough at this scale. */
export function distanceM(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number },
): number {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.hypot(x, y) * 6_371_000;
}

function modesOf(list: readonly OtpStop[]): string[] {
  const modes = new Set<string>();
  for (const stop of list) if (stop.vehicleMode) modes.add(stop.vehicleMode);
  return [...modes].sort();
}

function mean(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function byId(a: OtpStop, b: OtpStop): number {
  return a.gtfsId < b.gtfsId ? -1 : a.gtfsId > b.gtfsId ? 1 : 0;
}
