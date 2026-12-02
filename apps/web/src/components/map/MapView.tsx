import {
  Camera,
  GeoJSONSource,
  Layer,
  Map as MapLibreMap,
} from "@maplibre/maplibre-react-native";
import { StyleSheet } from "react-native";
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

export function MapView({ route, focus }: MapProps) {
  return (
    <MapLibreMap style={StyleSheet.absoluteFill} mapStyle={MAP_STYLE_URL}>
      {focus ? (
        <Camera
          center={[focus.lon, focus.lat]}
          zoom={focus.zoom}
          duration={1200}
        />
      ) : route ? (
        <Camera
          bounds={lineBounds(route)}
          padding={{ top: 40, right: 40, bottom: 40, left: 40 }}
        />
      ) : (
        <Camera
          initialViewState={{ center: BELGIUM_CENTER, zoom: BELGIUM_ZOOM }}
        />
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
      {focus && (
        <GeoJSONSource id="focus" data={focusPoint(focus)}>
          <Layer id="focus" type="circle" paint={FOCUS_PAINT} />
        </GeoJSONSource>
      )}
    </MapLibreMap>
  );
}
