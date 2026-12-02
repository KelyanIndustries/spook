import "maplibre-gl/dist/maplibre-gl.css";
import {
  type GeoJSONSource,
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
} from "maplibre-gl";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { color, radius, space, text } from "@/theme/tokens";
import {
  BELGIUM_CENTER,
  BELGIUM_ZOOM,
  FOCUS_PAINT,
  focusPoint,
  lineBounds,
  MAP_STYLE_URL,
  type MapProps,
  ROUTE_COLOR,
} from "./types";

// Served from public/, copied there by scripts/copy-maplibre-worker.mjs.
setWorkerUrl("/maplibre-gl-worker.mjs");

export function MapView({ route, focus }: MapProps) {
  const { t } = useTranslation();
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [unsupported, setUnsupported] = useState(() => !hasWebGL2());

  useEffect(() => {
    if (!container.current || unsupported) return;
    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container: container.current,
        style: MAP_STYLE_URL,
        center: BELGIUM_CENTER,
        zoom: BELGIUM_ZOOM,
        attributionControl: { compact: true },
      });
    } catch {
      // maplibre-gl 6 needs WebGL2 (ADR-0004). The rest of the app, like
      // the search, keeps working without the map.
      setUnsupported(true);
      return;
    }
    // Bottom right: the search panel covers the top on small screens.
    map.addControl(
      new NavigationControl({ showCompass: false }),
      "bottom-right",
    );
    mapRef.current = map;

    map.on("load", () => {
      map.addSource("focus", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "focus",
        type: "circle",
        source: "focus",
        paint: FOCUS_PAINT,
      });

      if (route) {
        map.addSource("route", { type: "geojson", data: route });
        map.addLayer({
          id: "route",
          type: "line",
          source: "route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": ROUTE_COLOR, "line-width": 5 },
        });
        map.fitBounds(lineBounds(route), { padding: 40, duration: 0 });
      }
    });

    return () => {
      mapRef.current = null;
      map.remove();
    };
  }, [route, unsupported]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focus) return;
    const show = () => {
      (map.getSource("focus") as GeoJSONSource | undefined)?.setData(
        focusPoint(focus),
      );
      map.flyTo({
        center: [focus.lon, focus.lat],
        zoom: focus.zoom,
        duration: 1200,
        essential: true,
      });
    };
    if (map.isStyleLoaded() && map.getSource("focus")) show();
    else map.once("load", show);
  }, [focus]);

  if (unsupported) {
    return (
      <div style={fallback.screen} role="img" aria-label={t("map.unsupported")}>
        <div style={fallback.card}>
          <div style={fallback.title}>{t("map.unsupported")}</div>
          <div style={fallback.hint}>{t("map.unsupportedHint")}</div>
        </div>
      </div>
    );
  }

  return <div ref={container} style={{ flex: 1, width: "100%" }} />;
}

/**
 * maplibre-gl 6 needs WebGL2, and without it fails after the map is made,
 * out of reach of a try. So the app asks the browser first.
 */
function hasWebGL2(): boolean {
  try {
    return document.createElement("canvas").getContext("webgl2") !== null;
  } catch {
    return false;
  }
}

/** Where the map would be: a faint grid, like squared paper, and a note. */
const fallback = {
  screen: {
    flex: 1,
    width: "100%",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    padding: space.xl,
    boxSizing: "border-box",
    backgroundColor: color.paperAlt,
    backgroundImage: `linear-gradient(${color.line} 1px, transparent 1px), linear-gradient(90deg, ${color.line} 1px, transparent 1px)`,
    backgroundSize: "32px 32px",
  },
  card: {
    maxWidth: 420,
    padding: `${space.md}px ${space.lg}px`,
    borderRadius: radius.md,
    border: `2px solid ${color.ink}`,
    backgroundColor: color.paper,
  },
  // In CSS, a line height without unit is a multiple of the font size.
  title: {
    ...text.title,
    lineHeight: `${text.title.lineHeight}px`,
    color: color.ink,
  },
  hint: {
    ...text.small,
    lineHeight: `${text.small.lineHeight}px`,
    color: color.inkMuted,
    marginTop: 2,
  },
} satisfies Record<string, CSSProperties>;
