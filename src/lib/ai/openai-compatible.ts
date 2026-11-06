import { exaSearch } from "@/lib/search/exa";
import { getSystemPrompt } from "./prompt";
import type { AIProvider, ChatMessage, StreamOptions } from "./types";

interface Config {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  visionModel?: string;
  headers?: Record<string, string>;
  extraBody?: Record<string, unknown>;
}

const CONNECT_TIMEOUT_MS = 25_000;

const SEARCH_TOOL = {
  type: "function",
  function: {
    name: "web_search",
    description:
      "Search the web for current or verifiable information. Use only when the question needs up-to-date facts (news, recent events, prices, scores, weather, latest versions, people or companies you are unsure about) or when the user asks you to search. Never use it for greetings, chit-chat, coding, math, translation, writing, or general knowledge you already know.",
    parameters: {
      type: "object",
      properties: { query: { type: "string", description: "A short, precise search query" } },
      required: ["query"],
    },
  },
};

const SEARCH_GUIDE =
  "You have a web_search tool. Understand the user's question first and decide yourself: call web_search ONLY if the answer truly needs current or verifiable information from the internet. For everything else answer directly without searching. After searching, answer from the results in the user's language. Do not paste raw URLs; the sources are shown to the user separately.";

type Wire = Record<string, unknown>;

function toWire(m: ChatMessage): Wire {
  if (!m.images?.length) return { role: m.role, content: m.content };
  return {
    role: m.role,
    content: [{ type: "text", text: m.content }, ...m.images.map((url) => ({ type: "image_url", image_url: { url } }))],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function* sse(res: Response): AsyncGenerator<any> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice(5).trim();
      if (payload === "[DONE]") return;
      try {
        yield JSON.parse(payload);
      } catch {
        /* sadar aan dhamaystirneyn */
      }
    }
  }
}

export function createOpenAICompatible(cfg: Config): AIProvider {
  return {
    async *stream(messages: ChatMessage[], extra?: string, opts?: StreamOptions) {
      const hasImages = messages.some((m) => m.images?.length);
      const model = hasImages && cfg.visionModel ? cfg.visionModel : cfg.model;
      let tools = !!opts?.search && !!process.env.EXA_API_KEY;
      const system = getSystemPrompt([extra, tools ? SEARCH_GUIDE : ""].filter(Boolean).join("\n\n") || undefined);
      const wire: Wire[] = [{ role: "system", content: system }, ...messages.map(toWire)];

      const call = async (withTools: boolean) => {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), CONNECT_TIMEOUT_MS);
        try {
          return await fetch(`${cfg.baseUrl}/chat/completions`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}`, ...cfg.headers },
            body: JSON.stringify({
              model,
              stream: true,
              ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
              ...cfg.extraBody,
              ...(withTools ? { tools: [SEARCH_TOOL], tool_choice: "auto" } : {}),
              messages: wire,
            }),
            signal: ctrl.signal,
          });
        } finally {
          clearTimeout(timer);
        }
      };

      for (let round = 0; round < 3; round++) {
        const withTools = tools && round < 2;
        let res = await call(withTools);

        // model-ku tool ma taageero → la'aanteed isku day
        if (!res.ok && withTools && res.status >= 400 && res.status < 500) {
          const txt = await res.text().catch(() => "");
          if (!/tool|function/i.test(txt)) throw new Error(`${cfg.name} HTTP ${res.status} ${txt.slice(0, 150)}`);
          tools = false;
          res = await call(false);
        }
        if (!res.ok || !res.body) {
          const txt = await res.text().catch(() => "");
          throw new Error(`${cfg.name} HTTP ${res.status} ${txt.slice(0, 150)}`);
        }

        const calls = new Map<number, { id: string; name: string; args: string }>();
        let text = "";

        for await (const chunk of sse(res)) {
          const delta = chunk?.choices?.[0]?.delta;
          if (!delta) continue;
          const thinking = delta.reasoning ?? delta.reasoning_content;
          if (thinking) yield { type: "thinking" as const, text: String(thinking) };
          if (delta.content) {
            text += String(delta.content);
            yield { type: "text" as const, text: String(delta.content) };
          }
          for (const tc of delta.tool_calls ?? []) {
            const i = tc.index ?? 0;
            const cur = calls.get(i) ?? { id: "", name: "", args: "" };
            if (tc.id) cur.id = tc.id;
            if (tc.function?.name) cur.name += tc.function.name;
            if (tc.function?.arguments) cur.args += tc.function.arguments;
            calls.set(i, cur);
          }
        }

        const list = [...calls.values()].filter((c) => c.name === "web_search");
        if (!list.length) return;

        const ids = list.map((c, i) => c.id || `call_${round}_${i}`);
        wire.push({
          role: "assistant",
          content: text || null,
          tool_calls: list.map((c, i) => ({ id: ids[i], type: "function", function: { name: c.name, arguments: c.args || "{}" } })),
        });

        for (let i = 0; i < list.length; i++) {
          let query = "";
          try {
            query = String(JSON.parse(list[i].args || "{}").query ?? "").trim();
          } catch {
            /* args khalad */
          }
          if (!query) {
            wire.push({ role: "tool", tool_call_id: ids[i], content: "No query provided." });
            continue;
          }
          yield { type: "search" as const, query };
          const hits = await exaSearch(query);
          for (const h of hits) yield { type: "source" as const, title: h.title, url: h.url };
          wire.push({
            role: "tool",
            tool_call_id: ids[i],
            content: hits.length ? hits.map((h, k) => `[${k + 1}] ${h.title}\n${h.url}\n${h.text}`).join("\n\n") : "No results found.",
          });
        }
      }
    },
  };
}
