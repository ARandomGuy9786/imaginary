import Link from "next/link";
import { aiConfig } from "../lib/ai";

export default function Home() {
  const aiOn = aiConfig() !== null;
  return (
    <>
      <div className="wrap">
        <section className="home-hero">
          <div>
            <h1 className="h1">Know what a university notice asks you to do, and by when.</h1>
            <p className="lead">
              Paste a notice. IMAGINARY shows every date and every action, copied word for word from the notice, and a
              summary of three sentences or fewer. It never guesses.
            </p>
            <div className="row">
              <Link className="btn btn-main" href="/notices"><span className="ic i-clip" aria-hidden="true" />Paste a notice</Link>
              <Link className="btn btn-line" href="/how-it-works">See how it works</Link>
            </div>
            <p className="note"><span className="ic i-lock" aria-hidden="true" />No account. Your notice is not saved.</p>
          </div>
          <div className="stage glow" aria-label="Example notice and what IMAGINARY found in it">
            <div className="paper">
              <p className="caps">Example notice · Language Centre</p>
              <p className="focus">
                Registration for the Thai language course for international students is now open. Students must{" "}
                <span className="a">register at the Language Centre</span> by <span className="d">15 November 2026</span> and{" "}
                <span className="a">pay the course fee</span> <span className="d">within 7 days of registration</span>. Classes
                start on <span className="d">Tuesday, 1 December 2026</span> in Building 3.
              </p>
            </div>
            <div className="sheet found race-wrap">
              <div className="top"><span className="caps">What IMAGINARY found</span><span className="caps">First 2 of 3 dates</span></div>
              <ul className="race">
                <li><div className="when"><span className="dot" />15 November 2026</div><div className="what">Register at the Language Centre</div></li>
                <li><div className="when"><span className="dot" />Within 7 days of registration</div><div className="what">Pay the course fee</div></li>
              </ul>
              <ul className="acts">
                <li><span className="ic i-check" aria-hidden="true" />Register at the Language Centre</li>
                <li><span className="ic i-check" aria-hidden="true" />Pay the course fee</li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      <section className="home-sec">
        <div className="wrap">
          <h2 className="h2">Three things, pulled from the notice</h2>
          <div className="grid">
            <p className="annot focus">
              The Semester 2 scholarship application is open. Students who wish to apply{" "}
              <span className="a">must submit the application form to the Student Affairs Office</span> by{" "}
              <span className="d">15 November 2026</span>. Late applications will not be accepted.
            </p>
            <ul className="keys">
              <li><span className="k"><span className="dot" /></span><div><b>Every date, exactly as written</b><p>&quot;15 November 2026&quot;, labelled with what it is for. &quot;Within 7 days&quot; stays &quot;within 7 days&quot;.</p></div></li>
              <li><span className="k"><span className="ic i-check" aria-hidden="true" /></span><div><b>Every action, starting with a verb</b><p>Submit the application form to the Student Affairs Office.</p></div></li>
              <li><span className="k"><span className="ic i-quote" aria-hidden="true" /></span><div><b>A summary of three sentences or fewer</b><p>{aiOn ? "Written in plain English, and checked so it adds no date the notice doesn't have." : "Picked from the notice's own sentences, in their own order."}</p></div></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="home-sec">
        <div className="wrap">
          <h2 className="h2">For international students in Thailand</h2>
          <p className="lead" style={{ marginTop: 14 }}>
            Official notices are long, formal and easy to misread in a second language. These are the ones that cost
            students the most when missed.
          </p>
          <ul className="inbox">
            <li><span className="src"><span className="ic i-mail" aria-hidden="true" />University email</span><span className="msg">Scholarship applications for Semester 2 must be submitted to the Student Affairs Office by 15 November 2026.</span><span className="got"><span className="dot" />1 date · 1 action</span></li>
            <li><span className="src"><span className="ic i-chat" aria-hidden="true" />LINE group</span><span className="msg">Thai language course registration is now open. Please register at the Language Centre.</span><span className="got">No date · 1 action</span></li>
            <li><span className="src"><span className="ic i-pin" aria-hidden="true" />Notice board</span><span className="msg">The Semester 2 exam timetable will be announced on 20 December 2026.</span><span className="got"><span className="dot" />1 date · No action</span></li>
          </ul>
        </div>
      </section>

      <div className="wrap">
        <section className="dusk">
          <div>
            <h2 className="h2">It never guesses</h2>
            <p style={{ marginTop: 16 }}>
              A wrong deadline is worse than none. IMAGINARY only copies what the notice says. When a notice has no date
              or no action, it tells you so.
            </p>
            <p style={{ marginTop: 16 }}><Link href="/how-it-works">How it reads a notice <span className="ic i-arrow" aria-hidden="true" /></Link></p>
          </div>
          <div>
            <div className="ex"><p className="caps">The notice says</p><q>Registration for the Thai language course is now open.</q><p className="out">Dates: None identified</p></div>
            <div className="ex"><p className="caps">The notice says</p><q>Pay the course fee within 7 days of registration.</q><p className="out"><span className="dot" />Within 7 days of registration</p></div>
          </div>
        </section>

        <section className="next">
          <h2 className="h2">What we are building next</h2>
          <ul>
            <li><p className="h3"><span className="ic i-lang" aria-hidden="true" /> Thai phrases <span className="tag">In development</span></p><p className="muted" style={{ marginTop: 6 }}>Useful Thai for the university, transport, restaurants, shopping and emergencies, with pronunciation you can read.</p></li>
            <li><p className="h3"><span className="ic i-chats" aria-hidden="true" /> Ask a question <span className="tag">In development</span></p><p className="muted" style={{ marginTop: 6 }}>Questions about university and daily life in Thailand, answered in simple English, with a pointer to the official source.</p></li>
          </ul>
        </section>

        <section className="privacy-strip">
          <p><span className="ic i-lock" aria-hidden="true" />No account. Your notice is read, shown back to you, and forgotten.</p>
          <Link className="btn btn-line btn-sm" href="/privacy">Read the privacy page</Link>
        </section>
      </div>
    </>
  );
}
