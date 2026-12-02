import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { SearchResult } from "@/api/use-search";
import { color, space, text } from "@/theme/tokens";
import { ModeChip, sortModes } from "./ModeChip";
import { ResultGlyph } from "./ResultGlyph";

type Props = {
  result: SearchResult;
  highlighted: boolean;
  onPress: () => void;
  onHover: () => void;
};

/**
 * One search result. A stop shows its modes and operator, a place or an
 * address shows where it is.
 */
export function ResultRow({ result, highlighted, onPress, onHover }: Props) {
  const { t } = useTranslation();
  const detail =
    result.type === "stop"
      ? t(`operators.${result.feed}`, { defaultValue: result.feed })
      : result.detail;

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={onHover}
      accessibilityRole="button"
      accessibilityLabel={`${t(`search.type.${result.type}`)}: ${result.name}, ${detail}`}
      style={[styles.row, highlighted && styles.highlighted]}
    >
      <View style={[styles.bar, highlighted && styles.barOn]} />
      <ResultGlyph type={result.type} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {result.name}
        </Text>
        <View style={styles.meta}>
          {result.type === "stop" &&
            sortModes(result.modes).map((mode) => (
              <ModeChip key={mode} mode={mode} />
            ))}
          {detail !== "" && (
            <Text
              style={result.type === "stop" ? styles.operator : styles.detail}
              numberOfLines={1}
            >
              {detail}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.line,
  },
  highlighted: { backgroundColor: color.paperAlt },
  /** The violet bar on the left of the highlighted row. */
  bar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  barOn: { backgroundColor: color.accent },
  body: { flex: 1, minWidth: 0, gap: 3 },
  name: { ...text.title, color: color.ink },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
    flexWrap: "wrap",
  },
  operator: {
    ...text.label,
    color: color.inkMuted,
    marginLeft: space.xs,
  },
  detail: { ...text.small, color: color.inkMuted },
});
