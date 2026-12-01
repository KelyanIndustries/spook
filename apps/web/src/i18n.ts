import { DEFAULT_LOCALE, matchLocale, messages } from "@spook/shared";
import { getLocales } from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { Platform } from "react-native";

// ADR-0012: the language follows the device, English as fallback.
const deviceLocale = matchLocale(
  getLocales().map((locale) => locale.languageTag),
);

if (Platform.OS === "web") {
  // Screen readers and browser translation read the page language.
  i18n.on("languageChanged", (language) => {
    document.documentElement.lang = language;
  });
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: messages.en },
    fr: { translation: messages.fr },
    nl: { translation: messages.nl },
  },
  lng: deviceLocale,
  fallbackLng: DEFAULT_LOCALE,
  // React already escapes text.
  interpolation: { escapeValue: false },
});

export default i18n;
