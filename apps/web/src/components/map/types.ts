import type { Feature, LineString } from "geojson";

export type MapProps = {
  /** Itinerary drawn on top of the base map. */
  route?: Feature<LineString>;
};

/** Free vector tiles, no API key (https://openfreemap.org). */
export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

export const ROUTE_COLOR = "#6d28d9";

/** [west, south, east, north] of a line, to fit the camera on it. */
export function lineBounds(
  line: Feature<LineString>,
): [number, number, number, number] {
  const lngs = line.geometry.coordinates.map((c) => c[0] ?? 0);
  const lats = line.geometry.coordinates.map((c) => c[1] ?? 0);
  return [
    Math.min(...lngs),
    Math.min(...lats),
    Math.max(...lngs),
    Math.max(...lats),
  ];
}
