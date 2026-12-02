import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import {
  type ServiceStatus as Status,
  useServiceStatus,
} from "@/api/use-service-status";
import { color, space, text } from "@/theme/tokens";

const COLORS: Record<Status, string> = {
  checking: color.inkFaint,
  ok: color.okBright,
  degraded: color.warningBright,
  offline: color.dangerBright,
};

/** A coloured light and a word, on the black band: is the service up? */
export function ServiceStatus() {
  const { t } = useTranslation();
  const status = useServiceStatus();

  return (
    <View
      style={styles.status}
      accessibilityRole="text"
      accessibilityLiveRegion="polite"
    >
      <View style={[styles.light, { backgroundColor: COLORS[status] }]} />
      <Text style={styles.label} numberOfLines={1}>
        {t(`status.${status}`)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  status: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
    gap: space.sm - 2,
  },
  light: { width: 8, height: 8, borderRadius: 4 },
  label: { ...text.label, color: color.onInkMuted, marginTop: 2 },
});
