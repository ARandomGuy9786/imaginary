"use client";

import { useRef, useState } from "react";
import { focusSegments } from "../lib/focus";
import { MAX_NOTICE_LENGTH, NONE_IDENTIFIED, type NoticeResult, validateNotice } from "../lib/notice";

type Status = "editing" | "loading" | "error" | "done";

/** Shortest time the loading state stays on screen, so it can be seen (UI-N-14). */
const MIN_LOADING_MS = 350;

/** Lab 6-1 example notices (UI-N-07). Choosing one fills the box; it does not submit. */
const EXAMPLES = [
  {
    label: "Scholarship deadline",
    text: "Students who wish to apply for the Semester 2 scholarship must submit the application form to the Student Affairs Office by 15 November 2026.",
  },
  {
    label: "Thai language course",
    text: "Registration for the Thai language course for international students is now open. Students must register at the Language Centre by 15 November 2026 and pay the course fee within 7 days of registration. Classes start on Tuesday, 1 December 2026 in Building 3. Please bring a copy of your passport on the first day. The Language Centre is open from 9:00 to 16:00 on weekdays.",
  },
  { label: "Exam timetable", text: "The Semester 2 exam timetable will be announced on 20 December 2026." },
];

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export default function NoticeSimplifier() {
  const [notice, setNotice] = useState("");
  const [status, setStatus] = useState<Status>("editing");
  const [message, setMessage] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<"network" | "server">("network");
  const [result, setResult] = useState<NoticeResult | null>(null);
  const [submitted, setSubmitted] = useState("");
  const inFlight = useRef(false);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  async function submit(text: string) {
    if (inFlight.current) return; // E7: a double click sends only one request
    const check = validateNotice(text);
    if (!check.ok) {
      setMessage(check.message); // E1, E4, E5: no request is sent
      setStatus("editing");
      boxRef.current?.focus();
      return;
    }
    inFlight.current = true;
    setMessage(null);
    setStatus("loading");
    const started = Date.now();
    try {
      const res = await fetch("/api/summarise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notice: text }),
      });
      const data = await res.json().catch(() => null);
      const wait = MIN_LOADING_MS - (Date.now() - started);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      if (!res.ok || !data || !Array.isArray(data.summary)) {
        if (res.status === 400 && data?.message) {
          setMessage(data.message);
          setStatus("editing");
        } else {
          setErrorKind("server"); // the app answered, but with an error (for example 500)
          setStatus("error");
        }
        return;
      }
      setResult(data as NoticeResult);
      setSubmitted(check.notice);
      setStatus("done");
      // UI-N-02: on a phone the result is below; bring it into view.
      requestAnimationFrame(() => {
        if (window.matchMedia("(max-width: 900px)").matches) resultRef.current?.scrollIntoView({ block: "start" });
      });
    } catch {
      setErrorKind("network"); // the request never reached the app
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }

  function startOver(keepText: boolean) {
    if (!keepText) setNotice("");
    setStatus("editing");
    setResult(null);
    setMessage(null);
    requestAnimationFrame(() => boxRef.current?.focus());
  }

  const loading = status === "loading";
  const over = notice.length > MAX_NOTICE_LENGTH;

  /* ---------- result view (UI-N-15, UI-N-16, UI-N-20 to UI-N-23) ---------- */
  if (status === "done" && result) {
    const segs = focusSegments(submitted, result.dates.map((d) => d.when), result.actions);
    return (
      <div className="work done arrive">
        <section className="pane" aria-label="Your notice, in focus">
          <p className="caps">Your notice</p>
          <p className="focus" data-testid="original-notice">
            {segs.map((s, i) => (s.kind === "plain" ? <span key={i}>{s.text}</span> : <span key={i} className={s.kind}>{s.text}</span>))}
          </p>
          <div className="legend" aria-hidden="true"><span><u>Underlined</u> a date</span><span><b style={{ color: "var(--ink)" }}>Bold</b> an action</span></div>
          <div className="row">
            <button type="button" className="btn btn-main btn-sm" onClick={() => startOver(false)}>
              <span className="ic i-clip" aria-hidden="true" />Summarise another notice
            </button>
            <button type="button" className="btn btn-line btn-sm" onClick={() => startOver(true)}>
              <span className="ic i-pen" aria-hidden="true" />Edit this notice
            </button>
          </div>
        </section>

        <div className="glow" ref={resultRef}>
          <article className="sheet res" aria-label="Result" data-testid="result">
            <div className="top"><span className="caps">Dates · in the order they appear</span><span className="caps">{plural(result.dates.length, "date")}</span></div>
            {result.dates.length === 0 ? (
              <p className="none" data-testid="dates-none">{NONE_IDENTIFIED}</p>
            ) : (
              <ul className="race" data-testid="dates">
                {result.dates.map((d, i) => (
                  <li key={i}><div className="when"><span className="dot" aria-hidden="true" />{d.when}</div><div className="what">{d.label}</div></li>
                ))}
              </ul>
            )}
            <div className="body">
              <section>
                <h2><span className="ic i-check" aria-hidden="true" />What you need to do</h2>
                {result.actions.length === 0 ? (
                  <p className="none" data-testid="actions-none">{NONE_IDENTIFIED}</p>
                ) : (
                  <ul className="acts" data-testid="actions">
                    {result.actions.map((a, i) => <li key={i}><span className="ic i-check" aria-hidden="true" />{a}</li>)}
                  </ul>
                )}
              </section>
              <section className="sum">
                <h2><span className="ic i-quote" aria-hidden="true" />Summary</h2>
                <p className="caps" data-testid="source" style={{ marginBottom: 10 }}>
                  {result.source === "ai" ? "Written by the AI model, checked against your notice" : "Picked from the notice's own sentences"}
                </p>
                <div data-testid="summary">{result.summary.map((s, i) => <p key={i}>{s}</p>)}</div>
              </section>
            </div>
          </article>
        </div>
      </div>
    );
  }

  /* ---------- input view: empty, messages, loading, error (UI-N-04 to UI-N-14, UI-N-17) ---------- */
  return (
    <div className="work">
      <section className="pane" aria-label="Your notice">
        <label className="lbl" htmlFor="notice">Paste a university notice</label>
        <p className="warn" role="note" data-testid="privacy-warning">
          <span className="ic i-warn" aria-hidden="true" />
          Do not paste personal information such as your passport number, student ID or phone number.
        </p>
        <textarea
          id="notice"
          ref={boxRef}
          data-testid="notice-input"
          className={loading ? "reading" : undefined}
          value={notice}
          onChange={(e) => setNotice(e.target.value)}
          readOnly={loading}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? "notice-count notice-msg" : "notice-count"}
        />
        <div className="bar">
          <span id="notice-count" className={over ? "count over" : "count"} data-testid="char-count">
            {notice.length.toLocaleString("en-US")} / {MAX_NOTICE_LENGTH.toLocaleString("en-US")} characters{over ? " · over the limit" : ""}
          </span>
          <div className="btns">
            <button type="button" className="btn btn-line btn-sm" disabled={loading || notice === ""} onClick={() => { setNotice(""); setMessage(null); boxRef.current?.focus(); }}>
              Clear
            </button>
            <button type="button" className="btn btn-main" data-testid="submit" onClick={() => submit(notice)} disabled={loading} aria-busy={loading}>
              {loading ? "Reading…" : "Summarise notice"}
            </button>
          </div>
        </div>
        <div aria-live="polite">
          {message && (
            <p className="field-msg" id="notice-msg" data-testid="input-message"><span className="ic i-warn" aria-hidden="true" />{message}</p>
          )}
        </div>
        <div className="try">
          <p className="caps" id="try-label">Try an example</p>
          <div className="chips" role="group" aria-labelledby="try-label">
            {EXAMPLES.map((ex) => (
              <button key={ex.label} type="button" className="chip" disabled={loading} onClick={() => { setNotice(ex.text); setMessage(null); boxRef.current?.focus(); }}>
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div>
        {status === "error" && (
          <div className="alert" role="alert" data-testid="error">
            <p><span className="ic i-warn" aria-hidden="true" />{errorKind === "network" ? "We could not read this notice. Check your connection and try again." : "We could not read this notice because of a problem on our side. Try again in a moment."}</p>
            <button type="button" className="btn btn-main btn-sm" data-testid="try-again" onClick={() => submit(notice)}>
              <span className="ic i-retry" aria-hidden="true" />Try again
            </button>
          </div>
        )}
        <section className={loading ? "sheet empty loading" : "sheet empty"} aria-label="Result" aria-busy={loading}>
          <div className="ph" aria-hidden="true">
            {[0, 1, 2].map((i) => <div key={i}><div className="bone" /><div className="bone s" /></div>)}
          </div>
          <div className="explain">
            {loading ? (
              <h2 data-testid="loading">Reading your notice…</h2>
            ) : (
              <>
                <h2>Your result appears here</h2>
                <ul>
                  <li><span className="dot" style={{ marginTop: 7 }} /><div><b>Dates</b><p>Every date in the notice, exactly as written, with what it is for.</p></div></li>
                  <li><span className="ic i-check" style={{ marginTop: 3 }} aria-hidden="true" /><div><b>What you need to do</b><p>Every action, starting with a verb.</p></div></li>
                  <li><span className="ic i-quote" style={{ marginTop: 3 }} aria-hidden="true" /><div><b>Summary</b><p>Three sentences or fewer, with no date the notice doesn&apos;t have.</p></div></li>
                  <li><span className="ic i-eye" style={{ marginTop: 3 }} aria-hidden="true" /><div><b>Your notice, in focus</b><p>The original, with its dates and actions marked so you can check them.</p></div></li>
                </ul>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
