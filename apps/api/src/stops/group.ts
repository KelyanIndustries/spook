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
 * Builds the rows of the stop index (ADR-0018): one per station with its
 * stops, then one per group of stops without a station that share a name
 * and stand close together. Stops that no route serves (no mode) are left
 * out, and so are stations left without any stop.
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

  const rows: StopRow[] = [];
  for (const station of stations) {
    const members = children.get(station.gtfsId);
    if (!members) continue;
    rows.push({
      id: station.gtfsId,
      name: station.name,
      lat: station.lat,
      lon: station.lon,
      feed: feedOf(station.gtfsId),
      modes: modesOf(members),
      stopIds: members.map((stop) => stop.gtfsId).sort(),
    });
  }

  const byName = new Map<string, OtpStop[]>();
  for (const stop of [...orphans].sort(byId)) {
    const key = `${feedOf(stop.gtfsId)}|${stop.name.trim().toLowerCase()}`;
    const list = byName.get(key) ?? [];
    list.push(stop);
    byName.set(key, list);
  }
  for (const sameName of byName.values()) {
    for (const group of clusterByDistance(sameName)) {
      const [first] = group as [OtpStop, ...OtpStop[]];
      rows.push({
        id: first.gtfsId,
        name: first.name,
        lat: mean(group.map((stop) => stop.lat)),
        lon: mean(group.map((stop) => stop.lon)),
        feed: feedOf(first.gtfsId),
        modes: modesOf(group),
        stopIds: group.map((stop) => stop.gtfsId),
      });
    }
  }
  return rows;
}

/** The feed id is the prefix OTP adds to every GTFS id, e.g. "sncb". */
export function feedOf(gtfsId: string): string {
  return gtfsId.slice(0, gtfsId.indexOf(":"));
}

/** Each stop joins the first group whose first stop is close enough. */
function clusterByDistance(list: readonly OtpStop[]): OtpStop[][] {
  const groups: OtpStop[][] = [];
  for (const stop of list) {
    const group = groups.find(
      ([first]) => first && distanceM(first, stop) <= MAX_GROUP_DISTANCE_M,
    );
    if (group) group.push(stop);
    else groups.push([stop]);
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
