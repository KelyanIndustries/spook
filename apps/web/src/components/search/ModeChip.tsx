import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { modeColor, otherMode, radius, space, text } from "@/theme/tokens";

/** Display order: the heaviest modes first, like on a station sign. */
const ORDER = ["RAIL", "SUBWAY", "TRAM", "BUS"];

export function sortModes(modes: readonly string[]): string[] {
  const rank = (mode: string) => {
    const index = ORDER.indexOf(mode);
    return index === -1 ? ORDER.length : index;
  };
  return [...modes].sort((a, b) => rank(a) - rank(b));
}

/** A coloured chip with the name of a transport mode: "Métro", "Tram"... */
export function ModeChip({ mode }: { mode: string }) {
  const { t } = useTranslation();
  const colors = modeColor[mode] ?? otherMode;
  return (
    <View style={[styles.chip, { backgroundColor: colors.background }]}>
      <Text style={[styles.label, { color: colors.text }]}>
        {t(`modes.${mode}`, { defaultValue: mode.toLowerCase() })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: space.xs + 2,
    paddingTop: 3,
    paddingBottom: 1,
    borderRadius: radius.sm,
  },
  label: { ...text.label, fontSize: 10 },
});
