import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap">
      <section className="nf">
        <h1 className="h1">This page does not exist</h1>
        <p className="lead" style={{ marginTop: 16 }}>The link may be old or mistyped.</p>
        <div className="row">
          <Link className="btn btn-main" href="/notices">Open the Notice Simplifier</Link>
          <Link className="btn btn-line" href="/">Go to the home page</Link>
        </div>
      </section>
    </div>
  );
}
