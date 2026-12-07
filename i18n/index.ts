import type enMessages from "./en.json";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";

export {
  DEFAULT_LOCALE,
  LOCALES,
  NON_DEFAULT_LOCALES,
  LOCALE_META,
  ORDERED_LOCALES,
  isLocale,
  isNonDefaultLocale,
  getLocaleDir,
  localizePath,
  stripLocaleFromPath,
} from "./config";
export type { Locale, NonDefaultLocale, LocaleMeta } from "./config";

export type Messages = typeof enMessages;

const localeLoaders: Record<Locale, () => Promise<Messages>> = {
  en: () => import("./en.json").then((mod) => mod.default),
  fr: () => import("./locales/fr.json").then((mod) => mod.default as unknown as Messages),
  de: () => import("./locales/de.json").then((mod) => mod.default as unknown as Messages),
  es: () => import("./locales/es.json").then((mod) => mod.default as unknown as Messages),
  pt: () => import("./locales/pt.json").then((mod) => mod.default as unknown as Messages),
  it: () => import("./locales/it.json").then((mod) => mod.default as unknown as Messages),
  nl: () => import("./locales/nl.json").then((mod) => mod.default as unknown as Messages),
  pl: () => import("./locales/pl.json").then((mod) => mod.default as unknown as Messages),
  sv: () => import("./locales/sv.json").then((mod) => mod.default as unknown as Messages),
  da: () => import("./locales/da.json").then((mod) => mod.default as unknown as Messages),
  tr: () => import("./locales/tr.json").then((mod) => mod.default as unknown as Messages),
  ru: () => import("./locales/ru.json").then((mod) => mod.default as unknown as Messages),
  ja: () => import("./locales/ja.json").then((mod) => mod.default as unknown as Messages),
  ko: () => import("./locales/ko.json").then((mod) => mod.default as unknown as Messages),
  ar: () => import("./locales/ar.json").then((mod) => mod.default as unknown as Messages),
};

export async function loadMessages(locale: string = DEFAULT_LOCALE): Promise<Messages> {
  const safeLocale: Locale = isLocale(locale) ? locale : DEFAULT_LOCALE;
  return localeLoaders[safeLocale]();
}
