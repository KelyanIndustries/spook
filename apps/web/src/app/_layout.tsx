import "@/i18n";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useAppFonts } from "@/theme/fonts";

export default function RootLayout() {
  // Waits for the fonts (bundled, so a few milliseconds) to avoid a flash
  // of text in the system font.
  const fontsReady = useAppFonts();
  if (!fontsReady) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="dark" />
    </>
  );
}
