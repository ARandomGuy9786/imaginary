"use client";

import { useRef, useState } from "react";
import {
  MAX_NOTICE_LENGTH,
  NONE_IDENTIFIED,
  type NoticeResult,
  validateNotice,
} from "../lib/notice";

type Status = "idle" | "loading" | "done" | "error";

/** Shortest time the loading state stays on screen, so students can see it (AC-03.6). */
const MIN_LOADING_MS = 350;

const ERROR_MESSAGE = "Sorry, we couldn't read this notice. Please try again.";

export default function NoticeSimplifier() {
  const [notice, setNotice] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<NoticeResult | null>(null);
  const [submitted, setSubmitted] = useState("");
  const inFlight = useRef(false);

  async function submit(text: string) {
    if (inFlight.current) return; // E7: a double click sends only one request
    const check = validateNotice(text);
    if (!check.ok) {
      setMessage(check.message); // E1, E4, E5: no request is sent
      setStatus("idle");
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
          setStatus("idle");
        } else {
          setStatus("error");
        }
        return;
      }
      setResult(data as NoticeResult);
      setSubmitted(check.notice);
      setStatus("done");
    } catch {
      setStatus("error"); // network failure or server down
    } finally {
      inFlight.current = false;
    }
  }

  const loading = status === "loading";
  const over = notice.length > MAX_NOTICE_LENGTH;

  return (
    <>
      <section className="card input" aria-labelledby="notice-label">
        <label id="notice-label" htmlFor="notice" className="label">
          Paste a university notice
        </label>
        <p className="warning" role="note" data-testid="privacy-warning">
          <span className="warning-icon" aria-hidden="true">!</span>
          Do not paste personal information, such as your passport number, student ID or phone
          number. IMAGINARY does not check what you paste.
        </p>
        <textarea
          id="notice"
          data-testid="notice-input"
          value={notice}
          onChange={(e) => setNotice(e.target.value)}
          placeholder="For example: Students who wish to apply for the Semester 2 scholarship must submit the application form to the Student Affairs Office by 15 November 2026."
          rows={8}
          aria-describedby="notice-count"
        />
        <div className="row">
          <span id="notice-count" className={over ? "count over" : "count"} data-testid="char-count">
            {notice.length.toLocaleString("en-US")} / {MAX_NOTICE_LENGTH.toLocaleString("en-US")} characters
          </span>
          <div className="buttons">
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setNotice("");
                setMessage(null);
              }}
              disabled={loading || notice === ""}
            >
              Clear
            </button>
            <button
              type="button"
              className="primary"
              data-testid="submit"
              onClick={() => submit(notice)}
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? "Reading…" : "Summarise notice"}
            </button>
          </div>
        </div>
        <div aria-live="polite">
          {message && (
            <p className="message" data-testid="input-message">
              {message}
            </p>
          )}
          {loading && (
            <p className="loading" data-testid="loading">
              <span className="spinner" aria-hidden="true" /> Reading your notice…
            </p>
          )}
          {status === "error" && (
            <div className="error" data-testid="error" role="alert">
              <p>{ERROR_MESSAGE}</p>
              <button type="button" className="primary" onClick={() => submit(notice)} data-testid="try-again">
                Try again
              </button>
            </div>
          )}
        </div>
      </section>

      {status === "done" && result && (
        <section className="results" aria-label="Result" data-testid="result">
          <article className="card original">
            <h2>Your notice</h2>
            <p className="original-text" data-testid="original-notice">
              {submitted}
            </p>
          </article>
          <div className="card output">
            <h2>Summary</h2>
            <div data-testid="summary">
              {result.summary.map((s, i) => (
                <p key={i}>{s}</p>
              ))}
            </div>

            <h2>Dates and deadlines</h2>
            {result.dates.length === 0 ? (
              <p className="none" data-testid="dates-none">{NONE_IDENTIFIED}</p>
            ) : (
              <ul className="dates" data-testid="dates">
                {result.dates.map((d, i) => (
                  <li key={i}>
                    <span className="date-label">{d.label}:</span> <span className="date-when">{d.when}</span>
                  </li>
                ))}
              </ul>
            )}

            <h2>What you need to do</h2>
            {result.actions.length === 0 ? (
              <p className="none" data-testid="actions-none">{NONE_IDENTIFIED}</p>
            ) : (
              <ul className="actions" data-testid="actions">
                {result.actions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </>
  );
}
