import en from "./messages/en.json" with { type: "json" };
import fr from "./messages/fr.json" with { type: "json" };
import nl from "./messages/nl.json" with { type: "json" };

/** Languages supported by Spook (ADR-0012). */
export const SUPPORTED_LOCALES = ["fr", "nl", "en"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

/** Used when none of the user's languages is supported. */
export const DEFAULT_LOCALE: Locale = "en";

/** English is the reference: the other languages must have the same keys. */
export type Messages = typeof en;

export const messages: Record<Locale, Messages> = { en, fr, nl };

/**
 * Picks the first supported language from the user's preferred ones, given
 * as BCP 47 tags in order of preference ("nl-BE", "fr", ...).
 */
export function matchLocale(tags: readonly string[]): Locale {
  for (const tag of tags) {
    const language = tag.split("-")[0]?.toLowerCase();
    const match = SUPPORTED_LOCALES.find((locale) => locale === language);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}
