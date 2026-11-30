import { Language } from "@/i18n/translations";

/**
 * Polished titles and descriptions Claude wrote for products saved from the admin
 * form's template ("Claude düzenlesin"). The owners' facts (`brief` on the product)
 * are the source: the wording is improved, the facts are never changed or added to.
 *
 * Opening /admin writes each entry into its Firestore product (`syncPolishedTexts`)
 * when `version` is higher than the product's `textVersion`, clears `needsPolish` and
 * puts a waiting product on sale. Raise `version` to push a corrected text again.
 * Keyed by the Firestore product id.
 */
export interface PolishedText {
  version: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export const POLISHED_TEXTS: Record<string, PolishedText> = {};
