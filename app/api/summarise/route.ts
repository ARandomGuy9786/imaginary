import { NextResponse } from "next/server";
import { aiConfig, askModel, checkAiReply } from "../../../lib/ai";
import { MAX_NOTICE_LENGTH, readNotice, validateNotice } from "../../../lib/notice";

/**
 * POST /api/summarise  { "notice": "..." }
 *
 * 1. Fixed rules read the notice (always; this is also the backup).
 * 2. If a free-tier AI model is configured, it reads the notice too, and its reply is
 *    checked against the notice before anything is shown (lib/ai.ts).
 * 3. If the model fails, is slow or is over its limit, the rules' result is returned.
 *
 * Privacy (US-07): the notice is read in memory only. It is never written to a
 * database, a file or the server log, including when something goes wrong.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_NOTICE_LENGTH * 4) {
      return NextResponse.json({ error: "too_long", message: "This notice is too long." }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad_request", message: "The request could not be read." }, { status: 400 });
  }

  const notice = (body as { notice?: unknown } | null)?.notice;
  const check = validateNotice(notice);
  if (!check.ok) {
    return NextResponse.json({ error: check.code, message: check.message }, { status: 400 });
  }

  try {
    const rules = readNotice(check.notice);
    const cfg = aiConfig();
    let result: typeof rules & { source: "ai" | "rules" } = { ...rules, source: "rules" };
    if (cfg) {
      try {
        const reply = await askModel(check.notice, cfg);
        const checked = checkAiReply(check.notice, reply, rules);
        result = { summary: checked.summary, dates: checked.dates, actions: checked.actions, source: checked.usedAi ? "ai" : "rules" };
      } catch {
        // AI down, slow or over its free limit: keep the rules' result. Nothing is logged.
      }
    }
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    // Deliberately no logging: an error report must not contain the notice (US-07).
    return NextResponse.json(
      { error: "server_error", message: "Something went wrong while reading the notice." },
      { status: 500 },
    );
  }
}
