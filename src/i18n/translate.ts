import { ai } from "@/lib/ai";
import { getAdminClient } from "@/lib/supabase/admin";
import { SOURCE_KEYS } from "./keys";
import { LANGS, type LangCode } from "./languages";

async function ask(prompt: string) {
  let out = "";
  for await (const ev of ai.stream([{ role: "user", content: prompt }], "groq")) {
    if (ev.type === "text") out += ev.text;
  }
  return out;
}

// Qoraalada app-ka ayaa AI-ga loogu tarjumaa mar keliya, kadibna database-ka ayaa lagu keydiyaa
export async function translateLang(code: LangCode) {
  const lang = LANGS.find((l) => l.code === code);
  if (!lang || code === "so") return 0;

  const admin = getAdminClient();
  const { data } = await admin.from("translations").select("dict").eq("lang", code).maybeSingle();
  const dict: Record<string, string> = { ...((data?.dict as Record<string, string>) ?? {}) };
  const todo = SOURCE_KEYS.filter((k) => !dict[k]);
  const batches: string[][] = [];
  for (let i = 0; i < todo.length; i += 40) batches.push(todo.slice(i, i + 40));

  const run = async (batch: string[]) => {
    const prompt = `Translate these app UI strings from Somali to ${lang.ai}. Keep placeholders like {name} and {n} unchanged. Keep brand names (Sahan AI, Sahan Coding, Sahan Shaqo, Google, GitHub, Groq, Gemini, DeepSeek, Pro, Free) unchanged. Keep each translation short and natural for buttons and labels. Return ONLY a JSON object that maps each original string to its translation.\n\n${JSON.stringify(batch)}`;
    try {
      const raw = await ask(prompt);
      const obj = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
      for (const k of batch) if (typeof obj[k] === "string" && obj[k].trim()) dict[k] = obj[k];
    } catch {
      /* qaybtan lama tarjumin; Soomaali ayaa lagu soo bandhigayaa */
    }
  };

  for (let i = 0; i < batches.length; i += 4) await Promise.all(batches.slice(i, i + 4).map(run));
  await admin.from("translations").upsert({ lang: code, dict, updated_at: new Date().toISOString() });
  return Object.keys(dict).length;
}
