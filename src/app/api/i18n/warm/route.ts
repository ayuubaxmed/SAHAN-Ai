import { isLang } from "@/i18n/languages";
import { translateLang } from "@/i18n/translate";

export const runtime = "nodejs";
export const maxDuration = 60;

// Isticmaal: curl -H "Authorization: Bearer $I18N_WARM_TOKEN" ".../api/i18n/warm?lang=fr"
export async function GET(req: Request) {
  const token = process.env.I18N_WARM_TOKEN;
  if (!token || req.headers.get("authorization") !== `Bearer ${token}`) {
    return Response.json({ error: "Ogolaansho la'aan" }, { status: 401 });
  }
  const lang = new URL(req.url).searchParams.get("lang");
  if (!isLang(lang)) return Response.json({ error: "Luuqad khalad ah" }, { status: 400 });
  const n = await translateLang(lang);
  return Response.json({ lang, translated: n });
}
