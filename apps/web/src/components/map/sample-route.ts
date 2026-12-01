import type { Feature, LineString } from "geojson";

/**
 * Rough Brussels-Central to Mechelen line, only to check that a route draws.
 * Real itineraries will come from OpenTripPlanner.
 */
export const SAMPLE_ROUTE: Feature<LineString> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "LineString",
    coordinates: [
      [4.3571, 50.8455],
      [4.361, 50.8604],
      [4.3787, 50.8784],
      [4.4136, 50.9019],
      [4.4441, 50.9406],
      [4.483, 51.0177],
    ],
  },
};
