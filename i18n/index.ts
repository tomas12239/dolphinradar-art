import en from "./en.json";

export const locales = ["en"] as const;
export type Locale = (typeof locales)[number];
export type Messages = typeof en;

const dictionaries: Record<Locale, Messages> = {
  en,
};

export function getMessages(locale: string = "en"): Messages {
  if (locale in dictionaries) {
    return dictionaries[locale as Locale];
  }
  return dictionaries.en;
}
