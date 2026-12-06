import Link from "next/link";

/** One footer for every page (UI-G-04). */
export default function SiteFooter() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div>
          <Link className="mark" href="/">
            <span className="sq" aria-hidden="true" />
            IMAGINARY
          </Link>
          <p style={{ marginTop: 14 }}>
            IMAGINARY gives guidance, not official university decisions. Always check the original notice.
          </p>
        </div>
        <ul>
          <li><Link href="/notices">Notice Simplifier</Link></li>
          <li><Link href="/how-it-works">How it works</Link></li>
          <li><Link href="/privacy">Privacy</Link></li>
          <li><Link href="/help">Help</Link></li>
        </ul>
        <div>
          <p>
            <a href="https://github.com/ARandomGuy9786/imaginary">
              <span className="ic i-gh" aria-hidden="true" /> Source code
            </a>
          </p>
          <p>Built by ROCKER NIKIVII for Teletubbies, 192-304 Agile Software Development.</p>
        </div>
      </div>
    </footer>
  );
}
