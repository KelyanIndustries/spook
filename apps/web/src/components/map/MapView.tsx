import {
  Camera,
  GeoJSONSource,
  Layer,
  Map as MapLibreMap,
} from "@maplibre/maplibre-react-native";
import { StyleSheet } from "react-native";
import { lineBounds, MAP_STYLE_URL, type MapProps, ROUTE_COLOR } from "./types";

export function MapView({ route }: MapProps) {
  return (
    <MapLibreMap style={StyleSheet.absoluteFill} mapStyle={MAP_STYLE_URL}>
      {route ? (
        <Camera
          bounds={lineBounds(route)}
          padding={{ top: 40, right: 40, bottom: 40, left: 40 }}
        />
      ) : (
        <Camera initialViewState={{ center: [4.35, 50.85], zoom: 8 }} />
      )}
      {route && (
        <GeoJSONSource id="route" data={route}>
          <Layer
            id="route"
            type="line"
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{ "line-color": ROUTE_COLOR, "line-width": 5 }}
          />
        </GeoJSONSource>
      )}
    </MapLibreMap>
  );
}
