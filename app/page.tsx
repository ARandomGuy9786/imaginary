import NoticeSimplifier from "../components/NoticeSimplifier";

export default function Home() {
  return (
    <div className="page">
      <header className="top">
        <div className="brand">
          <span className="wordmark">IMAGINARY</span>
          <span className="product">Notice Simplifier</span>
        </div>
        <p className="tagline">Paste a university notice. See what it says, every deadline, and what you need to do.</p>
      </header>
      <main>
        <NoticeSimplifier />
      </main>
      <footer className="foot">
        <p>IMAGINARY gives guidance, not official university decisions. Always check the original notice.</p>
        <p>No account needed. Your notice is not saved.</p>
      </footer>
    </div>
  );
}
