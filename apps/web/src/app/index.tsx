import { useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { SearchResult } from "@/api/use-search";
import { MapView } from "@/components/map/MapView";
import type { MapFocus } from "@/components/map/types";
import { SearchPanel } from "@/components/search/SearchPanel";
import { space } from "@/theme/tokens";

/** Closer for an address than for a whole area. */
const ZOOM: Record<SearchResult["type"], number> = {
  stop: 16,
  address: 17,
  place: 15,
};

/** Above this width, the panel floats on the left instead of the top. */
const WIDE = 720;

export default function Home() {
  const { width } = useWindowDimensions();
  const [focus, setFocus] = useState<MapFocus>();
  const wide = width >= WIDE;

  return (
    <View style={styles.screen}>
      <MapView focus={focus} />
      <SafeAreaView
        style={[styles.overlay, wide && styles.overlayWide]}
        edges={["top", "left", "right"]}
        pointerEvents="box-none"
      >
        <SearchPanel
          onSelect={(result) =>
            setFocus({
              lat: result.lat,
              lon: result.lon,
              zoom: ZOOM[result.type],
            })
          }
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    padding: space.md,
  },
  overlayWide: {
    right: undefined,
    width: 420 + space.xl * 2,
    padding: space.xl,
  },
});
