export interface SearchHit {
  title: string;
  url: string;
  text: string;
}

// Exa web search (https://api.exa.ai/search)
export async function exaSearch(query: string, n = 5): Promise<SearchHit[]> {
  const key = process.env.EXA_API_KEY;
  if (!key) return [];
  try {
    const res = await fetch("https://api.exa.ai/search", {
      method: "POST",
      headers: { "x-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ query, type: "auto", numResults: n, contents: { text: { maxCharacters: 1500 } } }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: { title?: string; url: string; text?: string }[] };
    return (data.results ?? []).map((r) => ({ title: r.title || r.url, url: r.url, text: String(r.text ?? "").slice(0, 1500) }));
  } catch {
    return [];
  }
}
