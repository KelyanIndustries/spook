import type { Locale } from "@spook/shared";

/** An address or a place found by Photon (ADR-0018). */
export interface PlaceResult {
  type: "address" | "place";
  /** OSM object, e.g. "osm:N2665165790". */
  id: string;
  /** "Rue Haute 12" for an address, "Atomium" for a place. */
  name: string;
  /** Where it is, e.g. "1000 Bruxelles". Empty when Photon has no city. */
  detail: string;
  lat: number;
  lon: number;
}

/** The part of a Photon GeoJSON feature that the search uses. */
export interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_type?: string;
    osm_id?: number;
    osm_key?: string;
    osm_value?: string;
    type?: string;
    name?: string;
    housenumber?: string;
    street?: string;
    postcode?: string;
    city?: string;
  };
}

/** Photon answers in about 50 ms; past this, the stops are enough. */
const PHOTON_TIMEOUT_MS = 2000;

/**
 * Asks Photon for more results than needed, since many are noise that
 * toPlaces() leaves out.
 */
const OVERFETCH = 3;

/** Searches addresses and places in Belgium, in the given language. */
export async function searchPlaces(
  photonUrl: string,
  query: string,
  lang: Locale,
  limit: number,
): Promise<PlaceResult[]> {
  const url = new URL("/api", photonUrl);
  url.searchParams.set("q", query);
  url.searchParams.set("lang", lang);
  url.searchParams.set("limit", String(limit * OVERFETCH));
  const response = await fetch(url, {
    signal: AbortSignal.timeout(PHOTON_TIMEOUT_MS),
  });
  if (!response.ok) {
    await response.text();
    // Not the URL: it holds the query, which is never logged.
    throw new Error(`Photon answered with status ${response.status}`);
  }
  const body = (await response.json()) as { features?: PhotonFeature[] };
  return toPlaces(body.features ?? []).slice(0, limit);
}

/** Shops, and things named after a place rather than the place itself. */
const NOISE_KEYS = new Set(["shop", "public_transport"]);
const NOISE_VALUES: Record<string, Set<string>> = {
  // Our stop index covers stops and platforms.
  highway: new Set(["bus_stop", "platform"]),
  amenity: new Set([
    "atm",
    "bench",
    "bicycle_parking",
    "bicycle_rental",
    "car_rental",
    "car_sharing",
    "charging_station",
    "parking",
    "parking_entrance",
    "pharmacy",
    "post_box",
    "taxi",
    "toilets",
    "vending_machine",
    "waste_basket",
  ]),
};

/** Whether the search keeps this OSM object. */
export function isUseful(key = "", value = ""): boolean {
  if (NOISE_KEYS.has(key)) return false;
  // Railway stations are kept, they help when the stop index has the name
  // in another language. Platforms, tram stops and the like are not.
  if (key === "railway") return value === "station";
  return !NOISE_VALUES[key]?.has(value);
}

/**
 * Turns Photon features into search results: noise left out, addresses
 * written the Belgian way ("Rue Haute 12"), duplicates removed. A named
 * place keeps its name even when it has an address, like a station.
 */
export function toPlaces(features: readonly PhotonFeature[]): PlaceResult[] {
  const results: PlaceResult[] = [];
  const seen = new Set<string>();
  for (const { geometry, properties: p } of features) {
    if (!isUseful(p.osm_key, p.osm_value)) continue;
    const houseNumber =
      p.housenumber && p.street ? `${p.street} ${p.housenumber}` : undefined;
    const isAddress = p.type === "street" || !p.name;
    const name = isAddress ? (houseNumber ?? p.name) : p.name;
    if (!name) continue;
    const detail = [p.postcode, p.city].filter(Boolean).join(" ");
    const type = isAddress ? "address" : "place";
    // "Gent-Sint-Pieters" and "Gent Sint-Pieters" are the same place.
    const key = `${type}|${name.toLowerCase().replace(/[\s-]+/g, " ")}|${detail}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const [lon, lat] = geometry.coordinates;
    results.push({
      type,
      id: `osm:${p.osm_type ?? ""}${p.osm_id ?? ""}`,
      name,
      detail,
      lat,
      lon,
    });
  }
  return results;
}
