import { describe, expect, it } from "vitest";
import { focusSegments } from "../lib/focus";
import { readNotice } from "../lib/notice";

describe("focus view of the original notice (US-12)", () => {
  const notice =
    "Students must register at the Language Centre by 15 November 2026 and pay the course fee within 7 days of registration.";
  const r = readNotice(notice);
  const segs = focusSegments(notice, r.dates.map((d) => d.when), r.actions);

  it("rebuilds the notice exactly, character for character", () => {
    expect(segs.map((s) => s.text).join("")).toBe(notice);
  });

  it("marks every date and action where it appears", () => {
    expect(segs.filter((s) => s.kind === "d").map((s) => s.text)).toEqual(["15 November 2026", "within 7 days of registration"]);
    expect(segs.filter((s) => s.kind === "a").map((s) => s.text)).toEqual(["register at the Language Centre", "pay the course fee"]);
  });

  it("marks nothing when the notice has no date or action (GWT-5)", () => {
    const n = "The campus has free Wi-Fi in all buildings.";
    expect(focusSegments(n, [], [])).toEqual([{ text: n, kind: "plain" }]);
  });
});
