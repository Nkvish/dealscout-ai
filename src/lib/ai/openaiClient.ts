// Thin wrapper around the OpenAI Chat Completions API. Falls back to a
// deterministic mock generator (mockGenerate.ts) when OPENAI_API_KEY isn't
// set, so the content pipeline is fully testable offline.

export function isOpenAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function callOpenAi(system: string, user: string): Promise<string> {
  if (!isOpenAiConfigured()) {
    throw new Error("OPENAI_API_KEY not set — caller should use mock mode instead");
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI API error ${res.status}: ${text}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("OpenAI response had no content");
  return content;
}
