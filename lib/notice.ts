/**
 * IMAGINARY notice reader (rule-based).
 *
 * The team has no paid AI service, so Sprint 1 reads notices with fixed rules
 * instead of a language model. Everything it returns is copied from the
 * notice itself, so it can never invent a date or an action (US-04, AC-03.5).
 *
 * Nothing in this file stores or logs the notice (US-07).
 */

/** Longest notice accepted. Team assumption until the Customer answers A2. */
export const MAX_NOTICE_LENGTH = 5000;

/** Most sentences in the summary. Team assumption until the Customer answers Q5. */
export const MAX_SUMMARY_SENTENCES = 3;

export const NONE_IDENTIFIED = "None identified";

export type LabelledDate = { label: string; when: string };

export type NoticeResult = {
  summary: string[];
  dates: LabelledDate[];
  actions: string[];
  /** "ai" when the free-tier AI model's checked reply was used, otherwise "rules". */
  source?: "ai" | "rules";
};

export type ValidationResult =
  | { ok: true; notice: string }
  | { ok: false; code: "empty" | "too_long" | "not_english"; message: string };

/** Wording from docs/design/01_UI_Requirements.md (UI-N-11 to UI-N-13). */
export const MESSAGES = {
  empty: "Paste the text of a notice first.",
  too_long: `This notice is longer than ${MAX_NOTICE_LENGTH.toLocaleString("en-US")} characters. Paste the part that matters, or split it.`,
  not_english: "Only notices in English are supported for now.",
} as const;

/** Checks a notice before any work is done (E1, E4, E5). */
export function validateNotice(input: unknown): ValidationResult {
  const text = typeof input === "string" ? input : "";
  const trimmed = text.trim();
  if (trimmed === "") return { ok: false, code: "empty", message: MESSAGES.empty };
  if (text.length > MAX_NOTICE_LENGTH) return { ok: false, code: "too_long", message: MESSAGES.too_long };
  if (!/[A-Za-z]/.test(trimmed)) return { ok: false, code: "not_english", message: MESSAGES.not_english };
  return { ok: true, notice: trimmed };
}

// ---------------------------------------------------------------------------
// Dates

const MONTH =
  "(?:January|February|March|April|May|June|July|August|September|October|November|December|" +
  "Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)";
const WEEKDAY = "(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)";
const ORD = "(?:st|nd|rd|th)?";
const YEAR = "(?:,?\\s+\\d{4})?";

const DATE_PATTERNS: RegExp[] = [
  // (Friday,) 15 November (2026)
  new RegExp(`\\b(?:${WEEKDAY},?\\s+)?\\d{1,2}${ORD}\\s+${MONTH}\\.?${YEAR}\\b`, "gi"),
  // (Friday,) November 15(th)(, 2026)
  new RegExp(`\\b(?:${WEEKDAY},?\\s+)?${MONTH}\\.?\\s+\\d{1,2}${ORD}${YEAR}\\b`, "gi"),
  // 15/11/2026 or 15-11-2026
  /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/g,
  // next Friday, this Monday, next week
  new RegExp(`\\b(?:next|this|coming)\\s+(?:${WEEKDAY}|week|month|semester|term)\\b`, "gi"),
  // within 7 days (of registration)
  /\bwithin\s+\d+\s+(?:working\s+|business\s+)?(?:days?|weeks?|months?)(?:\s+(?:of|after|from)\s+[A-Za-z][A-Za-z\s]*?)?(?=\s*[,.;!?)]|\s+and\s|\s*$)/gi,
  // today, tomorrow
  /\b(?:today|tomorrow|tonight)\b/gi,
];

type Span = { start: number; end: number; text: string };

/** Finds every date or time phrase, written exactly as in the notice. */
export function findDates(text: string): Span[] {
  const spans: Span[] = [];
  for (const pattern of DATE_PATTERNS) {
    pattern.lastIndex = 0;
    for (const m of text.matchAll(pattern)) {
      const start = m.index ?? 0;
      spans.push({ start, end: start + m[0].length, text: m[0].trim() });
    }
  }
  // Keep the longest phrase when two overlap, then sort by position.
  spans.sort((a, b) => b.end - b.start - (a.end - a.start));
  const kept: Span[] = [];
  for (const s of spans) {
    if (!kept.some((k) => s.start < k.end && k.start < s.end)) kept.push(s);
  }
  return kept.sort((a, b) => a.start - b.start);
}

// ---------------------------------------------------------------------------
// Sentences, clauses and actions

/** Splits a notice into sentences without breaking "Nov." or "15.11.2026". */
export function splitSentences(text: string): string[] {
  return text
    .replace(/\s*\n+\s*/g, "\n")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])|\n/)
    .map((s) => s.trim())
    .filter((s) => /[A-Za-z]/.test(s));
}

/** Splits a sentence into clauses at semicolons, commas before "and", and " and " before a verb. */
function splitClauses(sentence: string): string[] {
  return sentence
    .split(/;\s*|,\s+(?:and\s+|then\s+)?(?=[a-z])|\s+and\s+(?=(?:also\s+)?[a-z]+\s)/)
    .map((c) => c.trim())
    .filter(Boolean);
}

const ACTION_VERBS = [
  "register", "submit", "pay", "apply", "bring", "complete", "contact", "visit", "attend",
  "send", "upload", "fill", "check", "return", "collect", "sign", "email", "read", "remember",
  "ensure", "prepare", "book", "report", "update", "confirm", "renew", "present", "show",
  "follow", "go", "join", "download", "print", "keep", "wear", "arrive", "provide", "make",
  "enrol", "enroll", "obtain", "request", "inform", "notify", "reply", "respond", "choose",
  "select", "log", "save", "take",
];

const VERB_RE = new RegExp(`^(?:${ACTION_VERBS.join("|")})\\b`, "i");
const MODAL_RE =
  /\b(?:must|should|need to|needs to|are required to|is required to|have to|has to|are asked to|is asked to)\s+(?:also\s+|first\s+)?/i;
const PLEASE_RE = /^(?:please|kindly)\s+/i;

const DATE_LEAD =
  "(?:\\s*(?:by|on|before|until|till|from|at|after|no later than|not later than|starting|due|is|are|will be|between))?";

/** Removes date phrases (and the word that introduces them) from a clause. */
export function stripDates(clause: string): string {
  let out = clause;
  for (const d of findDates(clause)) {
    const escaped = d.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`${DATE_LEAD}\\s*${escaped}`, "i"), "");
  }
  return tidy(out);
}

function tidy(s: string): string {
  return s
    .replace(/\s+/g, " ")
    .replace(/^[\s,;:–—-]+|[\s,;:.!?–—-]+$/g, "")
    .trim();
}

function capitalise(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** Returns the action in a clause, or null if the clause asks the student to do nothing. */
export function actionFromClause(clause: string): string | null {
  let c = tidy(clause);
  const please = PLEASE_RE.test(c);
  c = c.replace(PLEASE_RE, "");
  const modal = c.match(MODAL_RE);
  if (modal && modal.index !== undefined) {
    c = c.slice(modal.index + modal[0].length);
  } else if (!please && !VERB_RE.test(c)) {
    return null;
  }
  if (!VERB_RE.test(c) && !please && !modal) return null;
  const action = stripDates(c);
  return action.split(" ").length >= 1 && action.length > 1 ? capitalise(action) : null;
}

// ---------------------------------------------------------------------------
// Labels for dates

const LABEL_MAX_WORDS = 8;

/** A short label saying what a date is for, taken from the words around it. */
function labelFor(clause: string): string {
  const action = actionFromClause(clause);
  let base = action ?? stripDates(clause);
  if (action) {
    // "Submit the application form to the Student Affairs Office" -> "Submit the application form"
    const words = base.split(" ");
    const cut = words.findIndex(
      (w, i) => i >= 2 && /^(?:to|at|in|for|with|via|through|from|of|on)$/i.test(w),
    );
    if (cut > 0) base = words.slice(0, cut).join(" ");
  }
  const words = base.split(" ").filter(Boolean);
  const short = words.slice(0, LABEL_MAX_WORDS).join(" ");
  return capitalise(tidy(short)) || "Date";
}

// ---------------------------------------------------------------------------
// Summary

const KEYWORDS =
  /\b(?:deadline|required|must|important|cancel+ed|closed|open|change[ds]?|scholarship|fee|exam|registration|apply|application|visa|class(?:es)?|course|payment|announce[ds]?)\b/gi;

function score(sentence: string, index: number): number {
  let s = 0;
  if (index === 0) s += 2;
  if (findDates(sentence).length) s += 2;
  if (splitClauses(sentence).some((c) => actionFromClause(c))) s += 2;
  s += Math.min((sentence.match(KEYWORDS) ?? []).length, 3) * 0.5;
  return s;
}

/** Picks the most important sentences, kept in the notice's own order. */
export function summarise(sentences: string[]): string[] {
  if (sentences.length <= MAX_SUMMARY_SENTENCES) return sentences;
  return sentences
    .map((text, index) => ({ text, index, score: score(text, index) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, MAX_SUMMARY_SENTENCES)
    .sort((a, b) => a.index - b.index)
    .map((s) => s.text);
}

// ---------------------------------------------------------------------------
// Main entry point

/** Reads a validated notice and returns its summary, labelled dates and actions. */
export function readNotice(notice: string): NoticeResult {
  const sentences = splitSentences(notice);
  const dates: LabelledDate[] = [];
  const actions: string[] = [];

  for (const sentence of sentences) {
    for (const clause of splitClauses(sentence)) {
      for (const d of findDates(clause)) {
        if (!dates.some((x) => x.when === d.text && x.label === labelFor(clause))) {
          dates.push({ label: labelFor(clause), when: d.text });
        }
      }
      const action = actionFromClause(clause);
      if (action && !actions.some((a) => a.toLowerCase() === action.toLowerCase())) {
        actions.push(action);
      }
    }
  }

  return { summary: summarise(sentences), dates, actions };
}
