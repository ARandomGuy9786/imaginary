/**
 * "Focus" view of the original notice (US-12, design brief §4.3):
 * splits the notice into plain text and the exact places where a found date ("d")
 * or action ("a") appears, so they can be shown sharp while the rest stays soft.
 * Only marks text that is really in the notice; matching ignores capital letters,
 * because actions are shown with a capital first letter.
 */
export type Segment = { text: string; kind: "plain" | "d" | "a" };

type Range = { start: number; end: number; kind: "d" | "a" };

function findAll(haystack: string, needle: string): number[] {
  const out: number[] = [];
  if (!needle) return out;
  const h = haystack.toLowerCase();
  const n = needle.toLowerCase();
  let i = h.indexOf(n);
  while (i !== -1) {
    out.push(i);
    i = h.indexOf(n, i + n.length);
  }
  return out;
}

export function focusSegments(notice: string, dates: string[], actions: string[]): Segment[] {
  const ranges: Range[] = [];
  // Dates first: where a date and an action overlap, the date wins.
  for (const d of dates) for (const s of findAll(notice, d)) ranges.push({ start: s, end: s + d.length, kind: "d" });
  for (const a of actions) {
    for (const s of findAll(notice, a)) {
      const r = { start: s, end: s + a.length, kind: "a" as const };
      if (!ranges.some((x) => r.start < x.end && x.start < r.end)) ranges.push(r);
    }
  }
  ranges.sort((x, y) => x.start - y.start);

  const segs: Segment[] = [];
  let pos = 0;
  for (const r of ranges) {
    if (r.start < pos) continue; // overlapping duplicate
    if (r.start > pos) segs.push({ text: notice.slice(pos, r.start), kind: "plain" });
    segs.push({ text: notice.slice(r.start, r.end), kind: r.kind });
    pos = r.end;
  }
  if (pos < notice.length) segs.push({ text: notice.slice(pos), kind: "plain" });
  return segs;
}
