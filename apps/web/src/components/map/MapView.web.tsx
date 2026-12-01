import "maplibre-gl/dist/maplibre-gl.css";
import {
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
} from "maplibre-gl";
import { useEffect, useRef } from "react";
import { lineBounds, MAP_STYLE_URL, type MapProps, ROUTE_COLOR } from "./types";

// Served from public/, copied there by scripts/copy-maplibre-worker.mjs.
setWorkerUrl("/maplibre-gl-worker.mjs");

export function MapView({ route }: MapProps) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;
    const map = new MapLibreMap({
      container: container.current,
      style: MAP_STYLE_URL,
      center: [4.35, 50.85],
      zoom: 8,
    });
    map.addControl(new NavigationControl(), "top-right");

    if (route) {
      map.on("load", () => {
        map.addSource("route", { type: "geojson", data: route });
        map.addLayer({
          id: "route",
          type: "line",
          source: "route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": ROUTE_COLOR, "line-width": 5 },
        });
        map.fitBounds(lineBounds(route), { padding: 40, duration: 0 });
      });
    }

    return () => map.remove();
  }, [route]);

  return <div ref={container} style={{ flex: 1, width: "100%" }} />;
}
