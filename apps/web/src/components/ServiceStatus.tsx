import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import {
  type ServiceStatus as Status,
  useServiceStatus,
} from "@/api/use-service-status";
import { color, space, text } from "@/theme/tokens";

const COLORS: Record<Status, string> = {
  checking: color.inkFaint,
  ok: color.ok,
  degraded: color.warning,
  offline: color.danger,
};

/** A small pill with a coloured light: is the service up? */
export function ServiceStatus() {
  const { t } = useTranslation();
  const status = useServiceStatus();

  return (
    <View
      style={styles.pill}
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
  pill: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
    gap: 6,
    paddingVertical: space.xs,
    paddingHorizontal: space.sm + 2,
    borderRadius: 999,
    backgroundColor: color.paperAlt,
  },
  light: { width: 7, height: 7, borderRadius: 4 },
  label: { ...text.small, fontSize: 12, color: color.inkMuted, marginTop: 2 },
});
