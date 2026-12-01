import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { MapView } from "@/components/map/MapView";
import { SAMPLE_ROUTE } from "@/components/map/sample-route";
import { ServiceStatus } from "@/components/ServiceStatus";

export default function Home() {
  const { t } = useTranslation();

  return (
    <View style={styles.screen}>
      <MapView route={SAMPLE_ROUTE} />
      <View style={styles.header}>
        <Text style={styles.title}>Spook</Text>
        <Text style={styles.tagline}>{t("home.tagline")}</Text>
        <ServiceStatus />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 56,
    maxWidth: 420,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
  },
  title: { fontSize: 20, fontWeight: "700", color: "#6d28d9" },
  tagline: { marginTop: 2, fontSize: 14, color: "#1f2937" },
});
