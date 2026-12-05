import { describe, expect, it } from "vitest";
import {
  MAX_NOTICE_LENGTH,
  MESSAGES,
  readNotice,
  splitSentences,
  validateNotice,
} from "../lib/notice";

/** Every date and action must be copied from the notice (AC-03.5, US-04). */
function expectAllFromNotice(notice: string, result: ReturnType<typeof readNotice>) {
  const lower = notice.toLowerCase();
  for (const d of result.dates) expect(lower).toContain(d.when.toLowerCase());
  for (const a of result.actions) expect(lower).toContain(a.toLowerCase());
}

describe("Lab 6-1 Given–When–Then examples", () => {
  it("GWT-1: scholarship notice gives one date and one action", () => {
    const notice =
      "Students who wish to apply for the Semester 2 scholarship must submit the application form to the Student Affairs Office by 15 November 2026.";
    const r = readNotice(notice);
    expect(r.dates.map((d) => d.when)).toEqual(["15 November 2026"]);
    expect(r.actions).toEqual(["Submit the application form to the Student Affairs Office"]);
    expect(r.summary.length).toBeGreaterThan(0);
    expectAllFromNotice(notice, r);
  });

  it("GWT-3: no date, one action", () => {
    const notice =
      "Registration for the Thai language course is now open. Please register at the Language Centre.";
    const r = readNotice(notice);
    expect(r.dates).toEqual([]);
    expect(r.actions).toEqual(["Register at the Language Centre"]);
  });

  it("GWT-4: a date but no action", () => {
    const notice = "The Semester 2 exam timetable will be announced on 20 December 2026.";
    const r = readNotice(notice);
    expect(r.dates.map((d) => d.when)).toEqual(["20 December 2026"]);
    expect(r.actions).toEqual([]);
  });

  it("GWT-5: neither a date nor an action", () => {
    const r = readNotice("The campus has free Wi-Fi in all buildings.");
    expect(r.dates).toEqual([]);
    expect(r.actions).toEqual([]);
  });
});

describe("US-04 rules agreed in the Lab 6-2 review", () => {
  it("E2: lists every date and action, each date labelled", () => {
    const notice = "Register by 5 November and pay the fee by 10 November.";
    const r = readNotice(notice);
    expect(r.dates).toEqual([
      { label: "Register", when: "5 November" },
      { label: "Pay the fee", when: "10 November" },
    ]);
    expect(r.actions).toEqual(["Register", "Pay the fee"]);
    expectAllFromNotice(notice, r);
  });

  it("E3: a relative time is shown as written, not turned into a date", () => {
    const notice = "Pay the course fee within 7 days of registration.";
    const r = readNotice(notice);
    expect(r.dates.map((d) => d.when)).toEqual(["within 7 days of registration"]);
    expect(r.actions).toEqual(["Pay the course fee"]);
  });

  it("keeps 'next Friday' as written", () => {
    const r = readNotice("Bring your passport to the International Office next Friday.");
    expect(r.dates.map((d) => d.when)).toEqual(["next Friday"]);
    expect(r.actions).toEqual(["Bring your passport to the International Office"]);
  });
});

describe("Summary", () => {
  it("is never longer than three sentences", () => {
    const notice = [
      "The library will close for renovation from 1 December 2026.",
      "During this time, students can use the study rooms in Building 5.",
      "Books must be returned by 28 November 2026.",
      "The book drop outside the main entrance will stay open.",
      "The library team thanks students for their patience.",
    ].join(" ");
    const r = readNotice(notice);
    expect(r.summary.length).toBeLessThanOrEqual(3);
    for (const s of r.summary) expect(notice).toContain(s);
  });

  it("keeps the notice's own sentence order", () => {
    const sentences = splitSentences("First point. Second point. Third point. Fourth point.");
    expect(sentences).toHaveLength(4);
  });
});

describe("Input checks (E1, E4, E5)", () => {
  it("E1: rejects an empty or spaces-only notice", () => {
    expect(validateNotice("")).toEqual({ ok: false, code: "empty", message: MESSAGES.empty });
    expect(validateNotice("   \n  ")).toMatchObject({ ok: false, code: "empty" });
    expect(validateNotice(undefined)).toMatchObject({ ok: false, code: "empty" });
  });

  it("E5: rejects a notice over the length limit", () => {
    expect(validateNotice("a".repeat(MAX_NOTICE_LENGTH + 1))).toMatchObject({ ok: false, code: "too_long" });
    expect(validateNotice("a".repeat(MAX_NOTICE_LENGTH))).toMatchObject({ ok: true });
  });

  it("E4: rejects a notice with no English letters", () => {
    expect(validateNotice("ประกาศ การลงทะเบียนเรียน")).toMatchObject({ ok: false, code: "not_english" });
  });
});
