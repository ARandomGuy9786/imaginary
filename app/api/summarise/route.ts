import { NextResponse } from "next/server";
import { MAX_NOTICE_LENGTH, readNotice, validateNotice } from "../../../lib/notice";

/**
 * POST /api/summarise  { "notice": "..." }
 *
 * Privacy (US-07): the notice is read in memory only. It is never written to
 * a database, a file or the server log, including when something goes wrong.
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
    return NextResponse.json(readNotice(check.notice), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    // Deliberately no logging: an error report must not contain the notice (US-07).
    return NextResponse.json(
      { error: "server_error", message: "Something went wrong while reading the notice." },
      { status: 500 },
    );
  }
}
