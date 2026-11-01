import type { AIProvider, ChatMessage, StreamEvent, StreamOptions } from "./types";

interface Entry {
  name: string;
  provider: AIProvider;
}

export function withFailover(entries: Entry[]) {
  return {
    async *stream(messages: ChatMessage[], prefer?: string, extra?: string, opts?: StreamOptions): AsyncIterable<StreamEvent> {
      const hasImages = messages.some((m) => m.images?.length);
      const first = prefer ?? (opts?.search || hasImages ? "gemini" : undefined);
      const ordered = first
        ? [...entries.filter((e) => e.name === first), ...entries.filter((e) => e.name !== first)]
        : entries;
      let lastError: unknown = new Error("Ma jiro provider diyaar ah");

      for (const { name, provider } of ordered) {
        let started = false;
        try {
          console.log("AI_TRY", name);
          yield { type: "provider", name };
          for await (const ev of provider.stream(messages, extra, opts)) {
            if (ev.type === "text") started = true;
            yield ev;
          }
          if (started) return;
          throw new Error("Jawaab madhan");
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          console.error("AI_FAIL", name, msg.slice(0, 200));
          lastError = err;
          if (started) throw err;
        }
      }

      throw lastError;
    },
  };
}
