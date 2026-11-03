import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { SOURCE_KEYS } from "./keys";
import { DEFAULT_LANG, LANG_COOKIE, isLang, langFromCountry, type LangCode } from "./languages";
import { translateLang } from "./translate";

export type Dict = Record<string, string>;

// Mudnaanta: doorashada user-ka > cookie > waddanka (IP) > Soomaali
export async function resolveLang(pref?: string | null): Promise<LangCode> {
  if (isLang(pref)) return pref;
  const c = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(c)) return c;
  return langFromCountry((await headers()).get("x-vercel-ip-country"));
}

const mem = new Map<string, { dict: Dict; at: number }>();
const inflight = new Set<string>();

export async function getDict(lang: LangCode): Promise<Dict> {
  if (lang === DEFAULT_LANG) return {};
  const hit = mem.get(lang);
  if (hit && Date.now() - hit.at < 300_000) return hit.dict;

  let dict: Dict = {};
  try {
    const { data } = await getAdminClient().from("translations").select("dict").eq("lang", lang).maybeSingle();
    dict = (data?.dict as Dict) ?? {};
  } catch {
    /* SUPABASE_SECRET_KEY ama table ma jiro */
  }
  mem.set(lang, { dict, at: Date.now() });

  const missing = SOURCE_KEYS.some((k) => !dict[k]);
  if (missing && !inflight.has(lang)) {
    inflight.add(lang);
    after(async () => {
      try {
        await translateLang(lang);
        mem.delete(lang);
      } finally {
        inflight.delete(lang);
      }
    });
  }
  return dict;
}
