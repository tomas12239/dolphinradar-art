export const DEFAULT_LOCALE = "en" as const;

export const NON_DEFAULT_LOCALES = [
  "fr",
  "de",
  "es",
  "pt",
  "it",
  "nl",
  "pl",
  "sv",
  "da",
  "tr",
  "ru",
  "ja",
  "ko",
  "ar",
] as const;

export const LOCALES = [DEFAULT_LOCALE, ...NON_DEFAULT_LOCALES] as const;

export type Locale = (typeof LOCALES)[number];
export type NonDefaultLocale = (typeof NON_DEFAULT_LOCALES)[number];

export interface LocaleMeta {
  code: Locale;
  shortCode: string;
  nativeName: string;
  ogLocale: string;
  dir: "ltr" | "rtl";
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { code: "en", shortCode: "EN", nativeName: "English", ogLocale: "en_US", dir: "ltr" },
  it: { code: "it", shortCode: "IT", nativeName: "Italiano", ogLocale: "it_IT", dir: "ltr" },
  pt: { code: "pt", shortCode: "PT", nativeName: "Português", ogLocale: "pt_BR", dir: "ltr" },
  es: { code: "es", shortCode: "ES", nativeName: "Español", ogLocale: "es_ES", dir: "ltr" },
  fr: { code: "fr", shortCode: "FR", nativeName: "Français", ogLocale: "fr_FR", dir: "ltr" },
  de: { code: "de", shortCode: "DE", nativeName: "Deutsch", ogLocale: "de_DE", dir: "ltr" },
  nl: { code: "nl", shortCode: "NL", nativeName: "Nederlands", ogLocale: "nl_NL", dir: "ltr" },
  pl: { code: "pl", shortCode: "PL", nativeName: "Polski", ogLocale: "pl_PL", dir: "ltr" },
  sv: { code: "sv", shortCode: "SV", nativeName: "Svenska", ogLocale: "sv_SE", dir: "ltr" },
  da: { code: "da", shortCode: "DA", nativeName: "Dansk", ogLocale: "da_DK", dir: "ltr" },
  tr: { code: "tr", shortCode: "TR", nativeName: "Türkçe", ogLocale: "tr_TR", dir: "ltr" },
  ru: { code: "ru", shortCode: "RU", nativeName: "Русский", ogLocale: "ru_RU", dir: "ltr" },
  ja: { code: "ja", shortCode: "JA", nativeName: "日本語", ogLocale: "ja_JP", dir: "ltr" },
  ko: { code: "ko", shortCode: "KO", nativeName: "한국어", ogLocale: "ko_KR", dir: "ltr" },
  ar: { code: "ar", shortCode: "AR", nativeName: "العربية", ogLocale: "ar_SA", dir: "rtl" },
};

export const ORDERED_LOCALES: Locale[] = [
  "en",
  "it",
  "pt",
  "es",
  "fr",
  "de",
  "nl",
  "pl",
  "sv",
  "da",
  "tr",
  "ru",
  "ja",
  "ko",
  "ar",
];

const LOCALE_SET = new Set<string>(LOCALES);
const NON_DEFAULT_SET = new Set<string>(NON_DEFAULT_LOCALES);

export function isLocale(value: string | null | undefined): value is Locale {
  return typeof value === "string" && LOCALE_SET.has(value);
}

export function isNonDefaultLocale(
  value: string | null | undefined,
): value is NonDefaultLocale {
  return typeof value === "string" && NON_DEFAULT_SET.has(value);
}

export function getLocaleDir(locale: Locale): "ltr" | "rtl" {
  return LOCALE_META[locale]?.dir ?? "ltr";
}

export function localizePath(path: string, locale: Locale): string {
  if (!path) return locale === DEFAULT_LOCALE ? "/" : `/${locale}`;
  if (path.startsWith("#") || path.startsWith("http://") || path.startsWith("https://") || path.startsWith("mailto:")) {
    return path;
  }

  const hashIdx = path.indexOf("#");
  const withoutHash = hashIdx >= 0 ? path.slice(0, hashIdx) : path;
  const hash = hashIdx >= 0 ? path.slice(hashIdx) : "";

  const queryIdx = withoutHash.indexOf("?");
  const rawPathname = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
  const query = queryIdx >= 0 ? withoutHash.slice(queryIdx) : "";

  const normalized = rawPathname.startsWith("/") ? rawPathname : `/${rawPathname}`;

  if (locale === DEFAULT_LOCALE) {
    return `${normalized}${query}${hash}`;
  }

  if (normalized === "/") {
    return `/${locale}${query}${hash}`;
  }

  return `/${locale}${normalized}${query}${hash}`;
}

export function stripLocaleFromPath(pathname: string): {
  locale: Locale;
  basePath: string;
} {
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const segments = clean.split("/").filter(Boolean);
  const first = segments[0];
  if (first && isNonDefaultLocale(first)) {
    const rest = segments.slice(1).join("/");
    return {
      locale: first,
      basePath: rest ? `/${rest}` : "/",
    };
  }
  return {
    locale: DEFAULT_LOCALE,
    basePath: clean || "/",
  };
}
