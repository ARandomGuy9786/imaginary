"""Wraps each page body in src/ with the shared head, header and footer (T40: one layout everywhere).
Run: python3 build.py   (writes the .html files next to this script)"""
from pathlib import Path

HERE = Path(__file__).parent
PAGES = {  # file: (title, current nav item, show header button)
    "index.html": ("IMAGINARY · Understand university notices", "", True),
    "notices.html": ("Notice Simplifier · IMAGINARY", "notices", False),
    "notices-result.html": ("Notice Simplifier · IMAGINARY", "notices", False),
    "how-it-works.html": ("How it works · IMAGINARY", "how", True),
    "privacy.html": ("Privacy · IMAGINARY", "privacy", True),
    "help.html": ("Help · IMAGINARY", "help", True),
}
NAV = [("notices", "notices.html", "Notices"), ("how", "how-it-works.html", "How it works"),
       ("privacy", "privacy.html", "Privacy"), ("help", "help.html", "Help")]

HEAD = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="IMAGINARY shows every date, every action and a short summary of a university notice, copied from the notice itself.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,400..900&family=Atkinson+Hyperlegible+Next:wght@400;500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css">
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="hdr"><div class="wrap">
  <a class="mark" href="index.html" aria-label="IMAGINARY home"><span class="sq" aria-hidden="true"></span>IMAGINARY</a>
  <nav class="nav" aria-label="Main">{nav}</nav>
  {button}
  <button class="btn btn-line btn-sm menu-btn" aria-expanded="false"><span class="ic i-menu"></span>Menu</button>
</div></header>
<main id="main">
"""
FOOT = """</main>
<footer class="ftr"><div class="wrap">
  <div><a class="mark" href="index.html"><span class="sq" aria-hidden="true"></span>IMAGINARY</a>
    <p style="margin-top:14px">IMAGINARY gives guidance, not official university decisions. Always check the original notice.</p></div>
  <ul><li><a href="notices.html">Notice Simplifier</a></li><li><a href="how-it-works.html">How it works</a></li>
    <li><a href="privacy.html">Privacy</a></li><li><a href="help.html">Help</a></li></ul>
  <div><p><a href="https://github.com/ARandomGuy9786/imaginary"><span class="ic i-gh"></span> Source code</a></p>
    <p>Built by ROCKER NIKIVII for Teletubbies, 192-304 Agile Software Development.</p></div>
</div></footer>
</body></html>
"""

for name, (title, cur, show_btn) in PAGES.items():
    nav = "".join(
        f'<a href="{href}"{" aria-current=\"page\"" if key == cur else ""}>{label}</a>' for key, href, label in NAV)
    button = '<a class="btn btn-main btn-sm" href="notices.html">Open the Notice Simplifier</a>' if show_btn else ""
    body = (HERE / "src" / name).read_text(encoding="utf-8")
    (HERE / name).write_text(HEAD.format(title=title, nav=nav, button=button) + body + FOOT, encoding="utf-8")
    print("built", name)
