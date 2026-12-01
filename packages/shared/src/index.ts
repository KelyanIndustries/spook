/** Languages supported by Spook (ADR-0012). */
export const SUPPORTED_LOCALES = ["fr", "nl", "en"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];
