export type Language = {
  code: string;
  englishName: string;
  nativeName: string;
  flag: string;
  rtl?: boolean;
};

// 22 languages, chosen to cover the main language of every continent with a
// weight toward Europe (MENUO's primary market).
export const LANGUAGES: Language[] = [
  { code: "en", englishName: "English", nativeName: "English", flag: "🇬🇧" },
  { code: "fr", englishName: "French", nativeName: "Français", flag: "🇫🇷" },
  { code: "de", englishName: "German", nativeName: "Deutsch", flag: "🇩🇪" },
  { code: "es", englishName: "Spanish", nativeName: "Español", flag: "🇪🇸" },
  { code: "ca", englishName: "Catalan", nativeName: "Català", flag: "🏴" },
  { code: "it", englishName: "Italian", nativeName: "Italiano", flag: "🇮🇹" },
  { code: "pt", englishName: "Portuguese (Portugal)", nativeName: "Português (Portugal)", flag: "🇵🇹" },
  { code: "pt-BR", englishName: "Portuguese (Brazil)", nativeName: "Português (Brasil)", flag: "🇧🇷" },
  { code: "nl", englishName: "Dutch", nativeName: "Nederlands", flag: "🇳🇱" },
  { code: "pl", englishName: "Polish", nativeName: "Polski", flag: "🇵🇱" },
  { code: "sv", englishName: "Swedish", nativeName: "Svenska", flag: "🇸🇪" },
  { code: "el", englishName: "Greek", nativeName: "Ελληνικά", flag: "🇬🇷" },
  { code: "ru", englishName: "Russian", nativeName: "Русский", flag: "🇷🇺" },
  { code: "tr", englishName: "Turkish", nativeName: "Türkçe", flag: "🇹🇷" },
  { code: "ar", englishName: "Arabic", nativeName: "العربية", flag: "🇸🇦", rtl: true },
  { code: "zh", englishName: "Chinese", nativeName: "中文", flag: "🇨🇳" },
  { code: "ja", englishName: "Japanese", nativeName: "日本語", flag: "🇯🇵" },
  { code: "ko", englishName: "Korean", nativeName: "한국어", flag: "🇰🇷" },
  { code: "hi", englishName: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
  { code: "th", englishName: "Thai", nativeName: "ไทย", flag: "🇹🇭" },
  { code: "vi", englishName: "Vietnamese", nativeName: "Tiếng Việt", flag: "🇻🇳" },
  { code: "sw", englishName: "Swahili", nativeName: "Kiswahili", flag: "🇰🇪" },
];

export const DEFAULT_LANGUAGE = "en";

export function getLanguage(code: string): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export function isValidLanguage(code: string): boolean {
  return LANGUAGES.some((l) => l.code === code);
}

// Flag *emoji* are unreliable: Windows renders the regional-indicator pair as
// plain letters ("GB") instead of a flag. Real flag SVGs (from the
// "flag-icons" package, MIT, bundled in public/flags/) look the same everywhere.
const FLAG_COUNTRY: Record<string, string> = {
  en: "gb", fr: "fr", de: "de", es: "es", ca: "es-ct", it: "it", pt: "pt", "pt-BR": "br", nl: "nl", pl: "pl", sv: "se", el: "gr",
  ru: "ru", tr: "tr", ar: "sa", zh: "cn", ja: "jp", ko: "kr", hi: "in", th: "th", vi: "vn", sw: "ke",
};

/** Path of the flag SVG for a language code. */
export function flagSrc(languageCode: string): string {
  return `/flags/${FLAG_COUNTRY[languageCode] ?? "gb"}.svg`;
}

/** Code to give Intl.DisplayNames so the two Portuguese variants get
 * distinct names ("pt" alone would read as plain "Portuguese"). */
export function displayNameCode(code: string): string {
  return code === "pt" ? "pt-PT" : code;
}
