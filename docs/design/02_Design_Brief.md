# IMAGINARY — Design Brief (one combined direction)

**Version:** 1, approved 6 December 2026 and built into the app the same day
**Reads with:** 01_UI_Requirements.md (what each page contains)

Reasons first, then exact specs.

---

## 1. The idea in one sentence

**A notice comes into focus.** A university notice arrives as a blur of formal words; IMAGINARY brings the parts you must act on into sharp focus (the dates and the actions) and lets the rest go soft, on a calm white studio page with one warm signal: an orange square that always means *a date*.

## 2. What each reference gives (one UI, elements from all five)

| Reference | What we take | Where it shows |
|---|---|---|
| ***Madvillainy*** cover | **The orange square** as the single accent and the brand mark; **tiny, widely spaced capital labels**; black ink on grey. | The logo is an orange square beside "IMAGINARY". Every date carries a small orange square. Section labels are small spaced capitals. |
| **White race-car cover** | **The white studio**: seamless white ground, lots of space, one object "parked" with a soft floor shadow; **race-number dates**: big condensed figures with a small wide caption. | Page grounds are near-white. The result sheet sits on the page with a soft floor shadow. The dates strip at the top of a result reads like race numbers. |
| **Zoom-blur bridge photo** | **Focus**: the subject sharp, everything else soft; the **zoom-in moment**. | The original notice shows its dates and actions sharp and dark and the rest softer (the product's own mechanism). On Submit the notice blurs, then the key phrases sharpen into focus while the result arrives. |
| **Dusk pixel castle** | **The dark theme**: dusk slate, fog and moss with a single **ember** glow; **pixel steps**. | Dark mode is "dusk", not an inverted light theme: the orange becomes a glowing ember. The logo square and date markers have one stepped (pixel) corner. |
| **Airbrushed sky** | **Soft glow and grain**: a warm haze of mint, pink and orange. | One airbrushed glow behind the Home hero example and behind the result sheet, like the sun behind the figures. Never behind body text. |

What we do **not** take: the mask, the car, the castle or any figure (T28, T29: no borrowed artwork, nothing that says something else).

## 3. Rules that keep it from looking generic

1. **Orange means "date". Nothing else is orange.** Not buttons, not links, not headings (T27: one meaning per accent).
2. **Layouts differ by page type** (T26, T11): a split hero with a working example on Home, a two-pane workspace on Notices, a vertical sequence on How it works, a four-step journey on Privacy, an accordion on Help. One header and footer everywhere (T40).
3. **The product proves itself**: every page that explains something shows it on a real sample notice, not with icons and claims.
4. **Buttons look like buttons** (T15): filled ink for the main action, outlined for the secondary one, 44 px tall, never text-only.
5. **Rounded corners everywhere, 12 px on panels and 10 px on controls; the only sharp-stepped shape is the orange square** (the aesthetic exception Nick asked for in Lyfe).

## 4. Specs

### 4.1 Colour

**Light theme (studio).** Ground `#FBFBFA` · paper (sheets) `#FFFFFF` · studio floor `#EFEEEA` · ink `#141414` · graphite `#3B3B39` · mute text `#62625F` (6.1:1 on white) · lines `#E4E3DF` · **orange `#EC5B13`** (fills only, with ink text on it, 5.3:1) · focus-soft text `#73736F` (4.8:1).
Glow (Home hero and result only): mint `#BFE8C8`, pink `#F4C3D0`, peach `#FFC29A`, blurred and at most 55% opacity.

**Dark theme (dusk).** Ground `#14181C` · sheet `#1D2328` · raised `#252C32` · text `#ECEBE6` · mute `#A6ABA5` · lines `#323A42` · moss `#86A07E` (secondary icons only) · **ember `#FF8A3D`** with a soft glow on date markers · focus-soft text `#8E948E` (5.1:1 on sheet).

### 4.2 Type

| Role | Face | Use |
|---|---|---|
| Display and labels | **Anybody** (variable width) | Wide cut (width 140–150) for the wordmark and small spaced capitals; condensed cut (width 60–70) for race-number dates and big headings. One family, two characters. |
| Reading | **Atkinson Hyperlegible Next** | All body text, notices, summaries, actions. Designed for readers who find letters easy to confuse: right for students reading in a second language. |

Scale (laptop): display 56 / heading 32 / section 22 / body 17 / small 14 / label 11 (wide, tracked 0.24em). Phone: display 36, heading 26.

### 4.3 Components

- **Mark:** an orange square with one stepped corner, 20 px, and "IMAGINARY" in Anybody wide.
- **Date marker:** a 10 px orange square before every date, everywhere.
- **Race-number date:** date in Anybody condensed 30–40 px, label underneath in small wide capitals.
- **Focus text:** the original notice with dates (sharp, underlined in ink) and actions (sharp) against softer text.
- **Sheet:** white panel, 12 px radius, floor shadow `0 28px 40px -28px rgba(0,0,0,.25)`; in dusk, a raised panel with no shadow and a 1 px line.
- **Buttons:** main = ink fill, white text; secondary = 1.5 px ink outline. Hover darkens; press scales to 0.98.
- **Warning note:** graphite text with a Phosphor warning icon and a 1 px line, no coloured fill.
- **Icons:** Phosphor bold, from the team's icon library.

### 4.4 Motion (one authored moment)

On Submit: the notice text blurs (8 px) and the result area shows its skeleton; when the result arrives, the key phrases sharpen to 0 px blur over 450 ms (exponential ease-out) while the rest settles to the soft colour, and the dates strip rises 8 px into place. Reduced motion: a 150 ms fade. Nothing else animates on the page.

## 5. Risks

- **Fainter "out of focus" text** must still pass 4.5:1; specified above, checked at build.
- **The glow** can turn into decoration if it spreads; it is limited to two places.
- **Orange discipline** is easy to break later; the rule is in section 3 and in DESIGN.md once built.
