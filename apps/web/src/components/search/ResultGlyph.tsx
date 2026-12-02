import { StyleSheet, View } from "react-native";
import { color } from "@/theme/tokens";

/**
 * The shape in front of each result, the legend of the search:
 * a black square for a stop, a violet diamond for a place, a ring for an
 * address. Plain shapes, so they read at a glance and need no icon set.
 */
export function ResultGlyph({ type }: { type: "stop" | "place" | "address" }) {
  return (
    <View style={styles.box}>
      {type === "stop" && (
        <View style={styles.stop}>
          <View style={styles.stopDot} />
        </View>
      )}
      {type === "place" && <View style={styles.place} />}
      {type === "address" && <View style={styles.address} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  stop: {
    width: 22,
    height: 22,
    borderRadius: 5,
    backgroundColor: color.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  stopDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: color.paper,
  },
  place: {
    width: 14,
    height: 14,
    borderWidth: 3,
    borderColor: color.accent,
    transform: [{ rotate: "45deg" }],
  },
  address: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: color.inkMuted,
  },
});
