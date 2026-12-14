export type PolishedLang = "tr" | "en" | "es" | "de" | "ar" | "ru";

/** Title and description in all six languages, as returned by /api/polish */
export interface PolishedText {
  title: Record<PolishedLang, string>;
  description: Record<PolishedLang, string>;
}
