import type { Metadata } from "next";

export const metadata: Metadata = { title: "Help" };

const FAQ = [
  ["Why does it say “None identified”?", "The notice has no date, or no action, written in a way IMAGINARY recognises. It shows “None identified” instead of guessing. Read the original notice to be sure."],
  ["A date I can see is missing. Why?", "Some dates are written in ways the rules do not recognise yet, such as “the end of term”. The original notice is always shown beside the result so you can check."],
  ["Can I paste a notice in Thai?", "Not yet. Only notices in English are supported for now. If the university published an English version, paste that."],
  ["Is my notice saved?", "No. It is read in memory, shown back to you and forgotten. The privacy page has the details."],
  ["Is the result an official university decision?", "No. IMAGINARY gives guidance only. The university’s notice is always the final word."],
];

export default function Help() {
  return (
    <div className="wrap">
      <section className="page-intro">
        <h1 className="h1">Help and questions</h1>
        <p className="lead">Short answers about results, pasting and privacy.</p>
      </section>
      <div className="help-layout">
        <div className="faq">
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}<span className="ic i-caret" aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <aside className="side">
          <section>
            <h2 className="h3">Pasting tips</h2>
            <ul>
              <li><span className="ic i-mail" aria-hidden="true" />From an email: copy the body text, not the subject line.</li>
              <li><span className="ic i-chat" aria-hidden="true" />From a LINE group: press and hold the message, then Copy.</li>
              <li><span className="ic i-doc" aria-hidden="true" />From a PDF: select and copy the text. A screenshot cannot be pasted.</li>
            </ul>
          </section>
          <section>
            <h2 className="h3">If the result looks wrong</h2>
            <p className="muted" style={{ marginTop: 8 }}>Follow the original notice. Then tell the team what went wrong, with any personal details removed from the notice.</p>
            <p style={{ marginTop: 14 }}>
              <a className="btn btn-line btn-sm" href="https://github.com/ARandomGuy9786/imaginary/issues"><span className="ic i-gh" aria-hidden="true" />Report a problem</a>
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
