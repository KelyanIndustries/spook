import type { Feature, LineString, Point } from "geojson";
import { color } from "@/theme/tokens";

/** A point to show, e.g. the search result the user picked. */
export type MapFocus = {
  lat: number;
  lon: number;
  zoom: number;
};

export type MapProps = {
  /** Itinerary drawn on top of the base map. */
  route?: Feature<LineString>;
  /** The camera flies there and a marker shows it. */
  focus?: MapFocus;
};

/**
 * Free vector tiles, no API key (https://openfreemap.org). Positron is
 * light and grey, so the colours of the app stand out on it.
 */
export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

export const BELGIUM_CENTER: [number, number] = [4.35, 50.85];
export const BELGIUM_ZOOM = 7.5;

export const ROUTE_COLOR = color.accent;

/** The marker: a violet dot with a white ring, as a circle layer. */
export const FOCUS_PAINT = {
  "circle-radius": 8,
  "circle-color": color.accent,
  "circle-stroke-width": 4,
  "circle-stroke-color": "#ffffff",
} as const;

export function focusPoint(focus: MapFocus): Feature<Point> {
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Point", coordinates: [focus.lon, focus.lat] },
  };
}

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
