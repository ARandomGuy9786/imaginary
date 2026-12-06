/**
 * Optional free-tier AI reader (Sprint 1 plan, Lab 7-2).
 *
 * Off unless AI_API_KEY is set. Works with any provider that offers an
 * OpenAI-compatible "chat completions" endpoint (for example Google Gemini,
 * Groq or OpenRouter); set AI_BASE_URL and AI_MODEL to that provider's values.
 *
 * Safety rules (US-04, AC-03.5): whatever the model says is checked against the
 * notice. A date or an action is kept only if its exact words are in the notice,
 * a summary that mentions a date the notice does not contain is thrown away,
 * and the rule-based findings are always merged in. If the model fails, is slow
 * or is over its limit, the caller falls back to the rules.
 *
 * Privacy (US-07): the notice is sent to the provider but never logged here.
 */
import {
  findDates,
  MAX_SUMMARY_SENTENCES,
  type LabelledDate,
  type NoticeResult,
  splitSentences,
  stripDates,
} from "./notice";

export type AiConfig = { apiKey: string; baseUrl: string; model: string; providerName: string };

/** Reads the AI settings from the environment; null means AI is off. */
export function aiConfig(env: Record<string, string | undefined> = process.env): AiConfig | null {
  const apiKey = env.AI_API_KEY?.trim();
  const baseUrl = env.AI_BASE_URL?.trim();
  const model = env.AI_MODEL?.trim();
  if (!apiKey || !baseUrl || !model) return null;
  return { apiKey, baseUrl: baseUrl.replace(/\/+$/, ""), model, providerName: env.AI_PROVIDER_NAME?.trim() || "the AI provider" };
}

const TIMEOUT_MS = 8000;

const INSTRUCTIONS = `You read university notices for international students.
Reply with JSON only, in exactly this shape:
{"summary": ["sentence", "..."], "dates": [{"when": "...", "label": "..."}], "actions": ["..."]}
Rules:
- "summary": at most ${MAX_SUMMARY_SENTENCES} short sentences in plain, simple English saying what the notice is about. Do not add any date that is not in the notice.
- "dates": every date, deadline or time period in the notice. "when" must be copied EXACTLY, word for word, from the notice (for example "15 November 2026" or "within 7 days of registration"). Never calculate or invent a date. "label" is 1 to 6 words saying what the date is for.
- "actions": every thing the student must do, each copied EXACTLY, word for word, from the notice, starting with the verb (for example "submit the application form to the Student Affairs Office").
- If there is no date, use []. If there is no action, use []. Never guess.`;

/** Sends the notice to the model and returns its raw reply text. Throws on any failure. */
export async function askModel(notice: string, cfg: AiConfig, fetchImpl: typeof fetch = fetch): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: INSTRUCTIONS },
          { role: "user", content: notice },
        ],
      }),
    });
    if (!res.ok) throw new Error(`AI provider answered ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content;
    if (typeof text !== "string" || !text.trim()) throw new Error("AI provider sent no text");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// The safety check

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const tidy = (s: string) => s.replace(/\s+/g, " ").replace(/^[\s,;:.\-–—]+|[\s,;:.!?\-–—]+$/g, "").trim();
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/); // some models wrap JSON in prose or code fences
    if (!m) return null;
    try {
      return JSON.parse(m[0]);
    } catch {
      return null;
    }
  }
}

/** Rules first; an AI phrase is added only if it does not overlap one already in the list. */
function mergeAdding(base: string[], extra: string[]): string[] {
  const out = base.map(tidy).filter(Boolean);
  for (const raw of extra) {
    const s = tidy(raw);
    if (!s) continue;
    const n = norm(s);
    if (!out.some((o) => norm(o).includes(n) || n.includes(norm(o)))) out.push(s);
  }
  return out;
}

const positionIn = (notice: string, phrase: string) => {
  const i = norm(notice).indexOf(norm(phrase));
  return i === -1 ? Number.MAX_SAFE_INTEGER : i;
};

/**
 * Checks the model's reply against the notice and merges in the rule-based result.
 * Returns the rules' result unchanged if the reply cannot be used.
 */
export function checkAiReply(notice: string, reply: string, rules: NoticeResult): NoticeResult & { usedAi: boolean } {
  const data = parseJson(reply) as { summary?: unknown; dates?: unknown; actions?: unknown } | null;
  if (!data || typeof data !== "object") return { ...rules, usedAi: false };
  const inNotice = (s: string) => s.trim().length > 1 && norm(notice).includes(norm(s));

  // Dates: exact words from the notice only.
  const aiDates: LabelledDate[] = Array.isArray(data.dates)
    ? (data.dates as unknown[])
        .map((d) => (d && typeof d === "object" ? (d as { when?: unknown; label?: unknown }) : {}))
        .filter((d) => typeof d.when === "string" && inNotice(d.when as string))
        .map((d) => {
          const when = tidy(d.when as string);
          const label = typeof d.label === "string" ? tidy(d.label).split(" ").slice(0, 6).join(" ") : "";
          // Copy the date's exact wording (with its original capitals) from the notice.
          const at = norm(notice).indexOf(norm(when));
          const original = at === -1 ? when : notice.replace(/\s+/g, " ").slice(at, at + when.length);
          return { when: original, label: cap(label) || "Date" };
        })
    : [];
  const dates: LabelledDate[] = [];
  for (const d of [...rules.dates, ...aiDates]) {
    if (!dates.some((x) => norm(x.when) === norm(d.when))) dates.push(d);
  }
  dates.sort((a, b) => positionIn(notice, a.when) - positionIn(notice, b.when));

  // Actions: exact words from the notice only, merged with the rules' actions.
  const aiActions = Array.isArray(data.actions)
    ? (data.actions as unknown[])
        .filter((a): a is string => typeof a === "string" && inNotice(a))
        .map((a) => stripDates(a)) // the date belongs in Dates, not in the action
        .filter((a) => a.length > 1)
    : [];
  const actions = mergeAdding(rules.actions, aiActions)
    .sort((a, b) => positionIn(notice, a) - positionIn(notice, b))
    .map(cap);

  // Summary: at most 3 sentences, and no date that the notice does not contain.
  let summary = rules.summary;
  // "usedAi" means the AI's summary is shown (the card's label is about the summary).
  let usedAi = false;
  if (Array.isArray(data.summary)) {
    const text = (data.summary as unknown[]).filter((s): s is string => typeof s === "string").join(" ");
    const sentences = splitSentences(text).slice(0, MAX_SUMMARY_SENTENCES);
    const inventsDate = findDates(sentences.join(" ")).some((d) => !inNotice(d.text));
    if (sentences.length > 0 && !inventsDate) {
      summary = sentences;
      usedAi = true;
    }
  }
  return { summary, dates, actions, usedAi };
}
