import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import {
  type ServiceStatus as Status,
  useServiceStatus,
} from "@/api/use-service-status";

const COLORS: Record<Status, string> = {
  checking: "#9ca3af",
  ok: "#16a34a",
  degraded: "#d97706",
  offline: "#dc2626",
};

export function ServiceStatus() {
  const { t } = useTranslation();
  const status = useServiceStatus();

  return (
    <View style={styles.row} accessibilityRole="text">
      <View style={[styles.dot, { backgroundColor: COLORS[status] }]} />
      <Text style={styles.label}>{t(`status.${status}`)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", marginTop: 8, gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 12, color: "#4b5563" },
});
