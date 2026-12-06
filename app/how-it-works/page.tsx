import type { Metadata } from "next";
import { aiConfig } from "../../lib/ai";

export const metadata: Metadata = { title: "How it works" };

export default function HowItWorks() {
  const ai = aiConfig();
  return (
    <div className="wrap">
      <section className="page-intro">
        <h1 className="h1">How IMAGINARY reads a notice</h1>
        <p className="lead">It follows fixed rules and only copies words that are already in the notice. Here is the same notice at each step.</p>
      </section>

      <ol className="steps">
        <li className="step">
          <span className="n" aria-hidden="true">1</span>
          <div><h2>Split into sentences</h2><p className="t">So each date and action can be traced to the sentence it came from.</p></div>
          <div className="demo"><ol>
            <li>Registration for the Thai language course for international students is now open.</li>
            <li>Students must register at the Language Centre by 15 November 2026 and pay the course fee within 7 days of registration.</li>
            <li>Classes start on Tuesday, 1 December 2026 in Building 3.</li>
          </ol></div>
        </li>
        <li className="step">
          <span className="n" aria-hidden="true">2</span>
          <div><h2>Find the dates</h2><p className="t">Copied exactly as written, with the words around them as a label.</p></div>
          <div className="demo focus">Students must register at the Language Centre by <span className="d">15 November 2026</span> and pay the course fee <span className="d">within 7 days of registration</span>. Classes start on <span className="d">Tuesday, 1 December 2026</span> in Building 3.</div>
        </li>
        <li className="step">
          <span className="n" aria-hidden="true">3</span>
          <div><h2>Find the actions</h2><p className="t">Sentences that ask you to do something: &quot;must&quot;, &quot;please&quot;, or a sentence that starts with a verb.</p></div>
          <div className="demo focus">Students must <span className="a">register at the Language Centre</span> by 15 November 2026 and <span className="a">pay the course fee</span> within 7 days of registration. Please <span className="a">bring a copy of your passport on the first day</span>.</div>
        </li>
        <li className="step">
          <span className="n" aria-hidden="true">4</span>
          <div><h2>Pick the summary</h2><p className="t">Up to three sentences: the first one, and the ones with dates or actions, kept in their order.</p></div>
          <div className="demo">
            <span className="pick">Registration for the Thai language course for international students is now open.</span>{" "}
            <span className="pick">Students must register at the Language Centre by 15 November 2026 and pay the course fee within 7 days of registration.</span>{" "}
            <span className="pick">Classes start on Tuesday, 1 December 2026 in Building 3.</span>{" "}
            <span style={{ color: "var(--soft)" }}>Please bring a copy of your passport on the first day. The Language Centre is open from 9:00 to 16:00 on weekdays.</span>
          </div>
        </li>
      </ol>

      <section className="cols">
        <div>
          <h2 className="h2">Dates it finds</h2>
          <ul className="tbl">
            <li><b><span className="dot" />15 November 2026</b><span>Day, month, year</span></li>
            <li><b><span className="dot" />Tuesday, 1 December</b><span>With a weekday</span></li>
            <li><b><span className="dot" />15/11/2026</b><span>Numbers</span></li>
            <li><b><span className="dot" />Within 7 days of registration</b><span>Shown as written, never turned into a date</span></li>
            <li><b><span className="dot" />Next Friday</b><span>Shown as written</span></li>
          </ul>
        </div>
        <div>
          <h2 className="h2">What it cannot do yet</h2>
          <ul className="cant">
            <li><span className="ic i-warn" aria-hidden="true" />Dates written in other ways, such as &quot;the end of term&quot;.</li>
            <li><span className="ic i-warn" aria-hidden="true" />Actions not written as instructions, such as &quot;Students are reminded that fees are due&quot;.</li>
            <li><span className="ic i-warn" aria-hidden="true" />Notices in Thai. Paste the English version if there is one.</li>
            <li><span className="ic i-warn" aria-hidden="true" />Decide anything for you. The university&apos;s notice is always the final word.</li>
          </ul>
        </div>
      </section>

      <section className="why">
        <span className="ic i-cpu" aria-hidden="true" />
        <div>
          <h2 className="h3">{ai ? "Where the AI model comes in" : "Why there is no AI model right now"}</h2>
          <p className="muted" style={{ marginTop: 6 }}>
            {ai
              ? `A free-tier AI model from ${ai.providerName} writes the summary and suggests dates and actions. Free models can make things up, so every date and action it suggests is kept only if its exact words are in the notice, and a summary that mentions a date the notice doesn't have is thrown away. The fixed rules above always run too, and take over if the AI is down or over its free limit.`
              : "The team has no budget for a paid AI service, and the free-tier model is not switched on yet. Reading with fixed rules has one big advantage: because it only copies words from the notice, it cannot invent a date or an action."}
          </p>
        </div>
      </section>
    </div>
  );
}
