"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/notices", label: "Notices" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/privacy", label: "Privacy" },
  { href: "/help", label: "Help" },
];

/** One header for every page (UI-G-01 to UI-G-03). */
export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  // Close the phone menu on navigation and with Escape.
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const links = LINKS.map((l) => (
    <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>
      {l.label}
    </Link>
  ));

  return (
    <header className="hdr">
      <div className="wrap">
        <Link className="mark" href="/" aria-label="IMAGINARY home">
          <span className="sq" aria-hidden="true" />
          IMAGINARY
        </Link>
        <nav className="nav" aria-label="Main">{links}</nav>
        {path !== "/notices" && (
          <Link className="btn btn-main btn-sm btn-cta" href="/notices">Open the Notice Simplifier</Link>
        )}
        <button
          type="button"
          className="btn btn-line btn-sm menu-btn"
          aria-expanded={open}
          aria-controls="menu-panel"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="ic i-menu" aria-hidden="true" />
          Menu
        </button>
      </div>
      <nav id="menu-panel" className={open ? "menu-panel open" : "menu-panel"} aria-label="Main (phone)">
        {links}
      </nav>
    </header>
  );
}
