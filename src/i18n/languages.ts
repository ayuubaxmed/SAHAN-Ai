export const LANGS = [
  { code: "so", name: "Soomaali", ai: "Somali", rtl: false },
  { code: "en", name: "English", ai: "English", rtl: false },
  { code: "ar", name: "العربية", ai: "Arabic", rtl: true },
  { code: "fr", name: "Français", ai: "French", rtl: false },
  { code: "es", name: "Español", ai: "Spanish", rtl: false },
  { code: "pt", name: "Português", ai: "Portuguese", rtl: false },
  { code: "de", name: "Deutsch", ai: "German", rtl: false },
  { code: "it", name: "Italiano", ai: "Italian", rtl: false },
  { code: "tr", name: "Türkçe", ai: "Turkish", rtl: false },
  { code: "ru", name: "Русский", ai: "Russian", rtl: false },
  { code: "zh", name: "中文", ai: "Simplified Chinese", rtl: false },
  { code: "ja", name: "日本語", ai: "Japanese", rtl: false },
  { code: "ko", name: "한국어", ai: "Korean", rtl: false },
  { code: "hi", name: "हिन्दी", ai: "Hindi", rtl: false },
  { code: "id", name: "Bahasa Indonesia", ai: "Indonesian", rtl: false },
  { code: "sw", name: "Kiswahili", ai: "Swahili", rtl: false },
  { code: "am", name: "አማርኛ", ai: "Amharic", rtl: false },
  { code: "ur", name: "اردو", ai: "Urdu", rtl: true },
] as const;

export type LangCode = (typeof LANGS)[number]["code"];
export const DEFAULT_LANG: LangCode = "so";
export const LANG_COOKIE = "sahan_lang";

export const isLang = (x: unknown): x is LangCode => LANGS.some((l) => l.code === x);

const BY_COUNTRY: Record<string, LangCode> = {};
const add = (lang: LangCode, list: string) => list.split(" ").forEach((c) => (BY_COUNTRY[c] = lang));
add("so", "SO DJ");
add("en", "US GB CA AU NZ IE ZA NG GH");
add("ar", "SA AE EG IQ JO SY LB YE OM KW QA BH SD LY TN DZ MA PS MR");
add("fr", "FR BE CH SN CI CM ML BF NE TD GN MG CD CG GA BJ TG RW BI HT LU MC");
add("es", "ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR");
add("pt", "PT BR AO MZ GW CV");
add("de", "DE AT LI");
add("it", "IT SM VA");
add("tr", "TR");
add("ru", "RU BY KZ KG");
add("zh", "CN TW HK MO");
add("ja", "JP");
add("ko", "KR");
add("hi", "IN");
add("id", "ID");
add("sw", "KE TZ UG");
add("am", "ET");
add("ur", "PK");

// waddanka luuqaddiisa aan la taageerin → Soomaali (default)
export function langFromCountry(cc?: string | null): LangCode {
  return BY_COUNTRY[(cc ?? "").toUpperCase()] ?? DEFAULT_LANG;
}
