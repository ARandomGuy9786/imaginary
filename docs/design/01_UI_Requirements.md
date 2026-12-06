# IMAGINARY — UI Requirements

**Version:** draft 1, 6 December 2026 · **Owner:** ROCKER NIKIVII (Development Team) · **Product Owner:** Teletubbies
**Status:** approved by the team on 6 December 2026 and built into the app the same day (all pages and states in sections 3 to 9).

This document says what the website must contain and how each page must behave. It does not set colours or fonts; that is the design brief's job. Requirements are numbered so tests and Trello cards can point at them (for example `UI-N-04`).

---

## 1. Why the site needs more than one page

Today the app is a single screen. A real product site also has to answer the questions a student has *before* they trust it with a notice, and *after* something looks wrong:

| A student wonders… | Page that answers it |
|---|---|
| What is this, and is it for me? | Home |
| How do I use it? | Notices (the tool) |
| How does it work? Can I trust it? | How it works |
| What happens to what I paste? | Privacy |
| The result looks wrong. What now? | Help |

Features that are not built yet (Thai phrases, Ask a question) are **not** in the menu, because a menu item that leads nowhere looks like a feature that does nothing. They appear only on the Home page, in a section clearly labelled as in development.

## 2. Sitemap

```
/                 Home
/notices          Notice Simplifier (the tool)
/how-it-works     How it works
/privacy          Privacy
/help             Help and questions
404               Page not found
```

Every page shares one header and one footer (T40: one layout for the whole product).

## 3. Shared parts

| ID | Requirement |
|---|---|
| UI-G-01 | **Header:** the IMAGINARY mark (links to Home), then the links Notices, How it works, Privacy and Help, then one button, "Open the Notice Simplifier". On the Notices page itself the button is hidden. |
| UI-G-02 | The current page is marked in the menu by more than colour: an underline and `aria-current="page"`. |
| UI-G-03 | **Phone (under 768 px):** the menu folds into a "Menu" button that opens a full-width panel. The panel closes with the same button, with Escape, and when a link is chosen. The open/closed state is announced (`aria-expanded`). |
| UI-G-04 | **Footer:** "IMAGINARY gives guidance, not official university decisions. Always check the original notice." Links to Privacy and Help, and to the source code on GitHub. A credit line: built by ROCKER NIKIVII for Teletubbies, 192-304 Agile Software Development. |
| UI-G-05 | A "Skip to content" link is the first thing the keyboard reaches. |
| UI-G-06 | Every page has its own `<title>` and description, for example "Notice Simplifier · IMAGINARY". |
| UI-G-07 | Light and dark themes follow the device setting. Neither is an afterthought: both are designed and checked. |

## 4. Home (`/`)

**Job:** in a few seconds, show a student what the product does by doing it, and send them to the tool.

| ID | Requirement |
|---|---|
| UI-H-01 | **First screen:** one plain headline that says what it does, one supporting sentence, the main button "Paste a notice", and a live-looking example: a real sample notice from Lab 6-1, its dates and actions in focus, and the result beside it. The example is labelled "Example notice". |
| UI-H-02 | The main button is visible without scrolling at 1360×735 and at 390×844. |
| UI-H-03 | **"What you get" section:** the three outputs (a short summary, every date with a label, every action), each shown on the example itself with a short note linking each part to the words it came from. No row of same-size cards. |
| UI-H-04 | **"Made for international students in Thailand" section:** who it is for and the situations it is for: a scholarship email, a LINE group announcement, a registration notice. |
| UI-H-05 | **"It never guesses" section:** explains "None identified" and that relative times like "within 7 days" are shown as written. Links to How it works. |
| UI-H-06 | **"What we are building next" section:** Thai phrases and Ask a question, each labelled "In development", with one sentence each. No buttons, no dates promised. |
| UI-H-07 | **Privacy strip:** "No account. Your notice is not saved." with a link to Privacy. |

## 5. Notice Simplifier (`/notices`)

**Job:** paste, read, act. This is the page students return to; it must be fast and calm.

### 5.1 Layout

| ID | Requirement |
|---|---|
| UI-N-01 | **Laptop:** two areas side by side: the notice on the left and the result on the right. Once there is a result, the dates run across the top of the result area so the most urgent information is read first. |
| UI-N-02 | **Phone:** one column in reading order: notice box, button, then dates, actions, summary, and the original notice. After Submit, the page scrolls to the result. |
| UI-N-03 | The original notice stays visible beside the result (US-12). Its dates and actions are shown in focus (strong) and the rest of the text softer, so the student can check each one against the notice. Softer text still passes 4.5:1 contrast. |

### 5.2 The notice box

| ID | Requirement |
|---|---|
| UI-N-04 | A visible label, "Paste a university notice", above the box. No placeholder-only labels. |
| UI-N-05 | The privacy warning sits between the label and the box, so it is read before typing (US-07): "Do not paste personal information such as your passport number, student ID or phone number." |
| UI-N-06 | A character counter, "372 / 5,000", that changes to an error style past the limit, with words as well as colour. |
| UI-N-07 | **"Try an example"**: three sample notices from Lab 6-1 (scholarship, Thai course, exam timetable). Choosing one fills the box; it does not submit. |
| UI-N-08 | Buttons: "Summarise notice" (main) and "Clear". Each is at least 44 px tall. |

### 5.3 States

Every state is designed, not left to the browser.

| ID | State | What the student sees |
|---|---|---|
| UI-N-10 | **Empty** (first visit) | The result area explains what will appear there, using the three output headings with one line each. No fake result. |
| UI-N-11 | **Empty box submitted** | Under the box: "Paste the text of a notice first." No request is sent (E1). |
| UI-N-12 | **Too long** | Under the box: "This notice is longer than 5,000 characters. Paste the part that matters, or split it." No request (E5). |
| UI-N-13 | **Not English** | Under the box: "Only notices in English are supported for now." No request (E4). |
| UI-N-14 | **Loading** | The button reads "Reading…" and cannot be pressed (E7). The result area shows a skeleton in the shape of the result, and the notice text goes soft, ready to come into focus. Shown for at least 350 ms. |
| UI-N-15 | **Result** | Dates strip, actions, summary and the original notice in focus. A "Summarise another notice" button clears the box and returns focus to it. |
| UI-N-16 | **No dates or no actions** | That section says "None identified" in words, never an empty space (US-04). |
| UI-N-17 | **Request failed** | Above the result area: "We could not read this notice. Check your connection and try again." with a "Try again" button. The notice stays in the box (Q14). Errors do not apologise and say what to do. |

### 5.4 Result content

| ID | Requirement |
|---|---|
| UI-N-20 | **Dates:** each date exactly as written in the notice, with its label underneath, in the order it appears. |
| UI-N-21 | **Actions:** each action as a line starting with a verb, copied from the notice. |
| UI-N-22 | **Summary:** at most three sentences (team rule until the Customer answers Q5). Written by the free-tier AI model when it is on, otherwise picked from the notice's own sentences; either way it may not mention a date the notice does not contain. The card says which. |
| UI-N-23 | **The first date in the notice** may be given extra emphasis, but it is called "First date in the notice", never "next deadline", because the app does not work out which date comes first. |

## 6. How it works (`/how-it-works`)

**Job:** earn trust by being honest about the method and its limits.

| ID | Requirement |
|---|---|
| UI-W-01 | The method as a real sequence on one example notice: 1 the notice is split into sentences, 2 dates are found, 3 actions are found, 4 the summary sentences are picked. Each step shows the example at that step. |
| UI-W-02 | "What it finds": the kinds of dates it recognises, with examples ("15 November 2026", "Monday, 1 December", "within 7 days of registration", "next Friday"). |
| UI-W-03 | "What it cannot do yet": dates written in other ways ("the end of term"), actions not phrased as instructions, notices in Thai. Plain and specific. |
| UI-W-04 | "Why there is no AI model in this version": the team has no paid AI service, and copying only what is written means it cannot invent a date or action. |

## 7. Privacy (`/privacy`)

| ID | Requirement |
|---|---|
| UI-P-01 | What happens to a notice, as four steps: you paste it; it is read in the server's memory; the result is shown; it is gone. No database, no log line, no outside service. |
| UI-P-02 | What we ask: do not paste passport numbers, student IDs or phone numbers. The app warns but cannot check. |
| UI-P-03 | No account, no cookies for tracking. The page names the host (Vercel) and says it records basic request information, never the notice text. |

## 8. Help (`/help`)

| ID | Requirement |
|---|---|
| UI-Q-01 | Questions and answers, each one opening in place (an accordion with real buttons, keyboard operable): Why does it say "None identified"? A date is missing, why? Can I paste a notice in Thai? Is my notice saved? Is the result an official decision? |
| UI-Q-02 | "Pasting tips": from an email, from a LINE group, from a PDF (copy the text, not a screenshot). |
| UI-Q-03 | "If the result looks wrong": always follow the original notice; tell the team (contact link) with the notice text removed of personal details. |

## 9. Page not found

| ID | Requirement |
|---|---|
| UI-X-01 | Says the page does not exist and offers two links: Home and the Notice Simplifier. |

## 10. Across every page

| ID | Requirement |
|---|---|
| UI-A-01 | Text contrast at least 4.5:1 (3:1 for text 24 px and larger) in both themes. |
| UI-A-02 | Every control reachable and usable by keyboard, with a visible focus ring. |
| UI-A-03 | Meaning never by colour alone: dates have a marker *and* their own section heading; errors have words. |
| UI-A-04 | Body text at least 16 px, line length at most about 70 characters. |
| UI-A-05 | No sideways scrolling from 320 px up. Tap targets at least 44 px. |
| UI-A-06 | Motion respects "reduce motion": the focus transition becomes a simple fade. |
| UI-A-07 | Copy in plain English, short sentences, no jargon, no em dashes, no slogans. Controls name their action ("Summarise notice", not "Submit"). |
| UI-A-08 | Icons from one set only (Phosphor, from the team's icon library), never emoji. |
| UI-A-09 | Fonts self-hosted in the build, with `font-display: swap`. |

## 11. Out of scope for this round

Accounts, saving notices, Thai-language notices, the phrase helper and the question assistant screens, an admin area for content maintainers (US-09 to US-11).
