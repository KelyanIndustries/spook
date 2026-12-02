import { useFonts } from "expo-font";
import { font } from "./tokens";

/**
 * Loads the app fonts. Bundled with the app rather than fetched from
 * Google, so no request leaves for a third party (ADR-0016) and the PWA
 * works offline.
 */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    [font.regular]: require("../../assets/fonts/Overpass_400Regular.ttf"),
    [font.semibold]: require("../../assets/fonts/Overpass_600SemiBold.ttf"),
    [font.extrabold]: require("../../assets/fonts/Overpass_800ExtraBold.ttf"),
  });
  // If a font fails, the app still shows, with the system font.
  return loaded || error !== null;
}
