import { View } from "react-native";
import { MapView } from "@/components/map/MapView";
import { SAMPLE_ROUTE } from "@/components/map/sample-route";

export default function Home() {
  return (
    <View style={{ flex: 1 }}>
      <MapView route={SAMPLE_ROUTE} />
    </View>
  );
}
