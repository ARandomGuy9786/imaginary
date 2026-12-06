import type { Metadata } from "next";
import { aiConfig } from "../../lib/ai";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  const ai = aiConfig();
  return (
    <div className="wrap">
      <section className="priv-intro">
        <h1 className="h1">Your notice is read, shown back to you, and forgotten</h1>
        <p className="lead">IMAGINARY has no accounts and keeps nothing you paste. This is what happens to a notice, step by step.</p>
      </section>
      <ol className="journey">
        <li><span className="ic i-clip" aria-hidden="true" /><h2>You paste it</h2><p>{ai ? "The text goes from your browser to the IMAGINARY server." : "The text goes from your browser to the IMAGINARY server, and nowhere else."}</p></li>
        <li><span className="ic i-cpu" aria-hidden="true" /><h2>It is read in memory</h2><p>{ai ? `The server reads it with fixed rules and also sends it to ${ai.providerName}, the AI service that writes the summary. ${ai.providerName}'s own policy decides what it keeps.` : "The server reads it with fixed rules. No outside service or AI company receives it."}</p></li>
        <li><span className="ic i-eye" aria-hidden="true" /><h2>You see the result</h2><p>Dates, actions and a summary are sent back to your browser.</p></li>
        <li><span className="ic i-trash" aria-hidden="true" /><h2>It is gone</h2><p>IMAGINARY writes nothing to a database, a file or a log, not even when something goes wrong.</p></li>
      </ol>
      <section className="ask">
        <h2 className="h2">What we ask of you</h2>
        <ul>
          <li><span className="ic i-warn" aria-hidden="true" />Do not paste your passport number, student ID, phone number or other personal details. Remove them from the notice first.</li>
          <li><span className="ic i-warn" aria-hidden="true" />IMAGINARY warns you but cannot check what you paste.</li>
          <li><span className="ic i-lock" aria-hidden="true" />There are no cookies for tracking and nothing to sign in to.</li>
        </ul>
      </section>
      <p className="fine">
        IMAGINARY runs on Vercel. Like any web host, Vercel records basic information about each request so the
        service can run, such as which page was opened and when. The text of your notice is sent inside the request
        and IMAGINARY never writes it to a log.
      </p>
    </div>
  );
}
