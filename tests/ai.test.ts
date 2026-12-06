import { describe, expect, it } from "vitest";
import { aiConfig, askModel, checkAiReply } from "../lib/ai";
import { readNotice } from "../lib/notice";

const N2 =
  "Registration for the Thai language course for international students is now open. Students must register at the Language Centre by 15 November 2026 and pay the course fee within 7 days of registration. Classes start on Tuesday, 1 December 2026 in Building 3. Please bring a copy of your passport on the first day.";

describe("AI settings", () => {
  it("is off unless key, address and model are all set", () => {
    expect(aiConfig({})).toBeNull();
    expect(aiConfig({ AI_API_KEY: "k", AI_BASE_URL: "https://x/v1" })).toBeNull();
    expect(aiConfig({ AI_API_KEY: "k", AI_BASE_URL: "https://x/v1/", AI_MODEL: "m" })).toMatchObject({ baseUrl: "https://x/v1", model: "m" });
  });
});

describe("the safety check on the AI's reply (US-04, AC-03.5)", () => {
  const rules = readNotice(N2);

  it("drops a date the notice does not contain, and keeps real ones exactly as written", () => {
    const reply = JSON.stringify({
      summary: ["You can now register for the Thai course."],
      dates: [
        { when: "15 November 2026", label: "Registration deadline" },
        { when: "22 November 2026", label: "Fee due" }, // invented
      ],
      actions: ["register at the Language Centre"],
    });
    const r = checkAiReply(N2, reply, rules);
    const whens = r.dates.map((d) => d.when);
    expect(whens).toContain("15 November 2026");
    expect(whens).not.toContain("22 November 2026");
    expect(whens).toContain("within 7 days of registration"); // still there from the rules
    expect(r.usedAi).toBe(true);
  });

  it("drops an action the notice does not contain", () => {
    const reply = JSON.stringify({ summary: ["A course notice."], dates: [], actions: ["email your adviser", "pay the course fee"] });
    const r = checkAiReply(N2, reply, rules);
    expect(r.actions.map((a) => a.toLowerCase())).not.toContain("email your adviser");
    expect(r.actions.map((a) => a.toLowerCase())).toContain("pay the course fee");
  });

  it("throws away a summary that mentions a date the notice does not contain", () => {
    const reply = JSON.stringify({ summary: ["Register by 30 November 2026."], dates: [], actions: [] });
    const r = checkAiReply(N2, reply, rules);
    expect(r.summary).toEqual(rules.summary);
    expect(r.usedAi).toBe(false); // so the card does not claim the AI wrote it
  });

  it("keeps at most three summary sentences", () => {
    const reply = JSON.stringify({ summary: ["One.", "Two.", "Three.", "Four."], dates: [], actions: [] });
    expect(checkAiReply(N2, reply, rules).summary).toHaveLength(3);
  });

  it("falls back to the rules when the reply is not JSON", () => {
    const r = checkAiReply(N2, "Sorry, I cannot help.", rules);
    expect(r.usedAi).toBe(false);
    expect(r.dates).toEqual(rules.dates);
  });

  it("keeps the rules' wording and adds only what the rules missed, without the date words", () => {
    const n = "Students must submit the application form to the Student Affairs Office by 15 November 2026. Bring your student card to the interview.";
    const rr = readNotice(n);
    const reply = JSON.stringify({ summary: ["Apply for the scholarship."], dates: [{ when: "15 November 2026", label: "Deadline" }],
      actions: ["submit the application form to the Student Affairs Office by 15 November 2026", "Bring your student card to the interview"] });
    const r = checkAiReply(n, reply, rr);
    expect(r.actions[0]).toBe("Submit the application form to the Student Affairs Office");
    expect(r.dates).toEqual(rr.dates);
  });

  it("never loses what the rules found when the AI finds nothing (GWT-5 stays 'None identified')", () => {
    const n = "The campus has free Wi-Fi in all buildings.";
    const r = checkAiReply(n, JSON.stringify({ summary: ["Wi-Fi is free on campus."], dates: [], actions: [] }), readNotice(n));
    expect(r.dates).toEqual([]);
    expect(r.actions).toEqual([]);
  });
});

describe("calling the provider", () => {
  const cfg = { apiKey: "test", baseUrl: "https://example.test/v1", model: "m", providerName: "Test" };

  it("sends the notice and returns the reply text", async () => {
    const fake = (async (url: string, init: RequestInit) => {
      expect(url).toBe("https://example.test/v1/chat/completions");
      expect(String(init.body)).toContain("15 November 2026");
      return new Response(JSON.stringify({ choices: [{ message: { content: '{"summary":[],"dates":[],"actions":[]}' } }] }), { status: 200 });
    }) as unknown as typeof fetch;
    await expect(askModel(N2, cfg, fake)).resolves.toContain("summary");
  });

  it("throws when the provider refuses (for example, over the free limit)", async () => {
    const fake = (async () => new Response("rate limited", { status: 429 })) as unknown as typeof fetch;
    await expect(askModel(N2, cfg, fake)).rejects.toThrow("429");
  });
});
