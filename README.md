# IMAGINARY — Notice Simplifier

Built by **ROCKER NIKIVII** (Min Htet Aung, Lin Khant Pyae, Nay Linn Htin) for the Customer Team **Teletubbies**. Course 192-304 Agile Software Development.

**Live site:** https://imaginary-sigma.vercel.app

The site has five pages: **Home** (`/`), the **Notice Simplifier** (`/notices`), **How it works**, **Privacy** and **Help**. The design is described in `docs/design/` (UI requirements and design brief; approved 6 December 2026).

On the Notice Simplifier, a student pastes a university notice. The page shows:

- a short **summary** (at most three sentences, copied from the notice),
- every **date and deadline**, each with a label saying what it is for,
- every **action** the student must take,
- **"None identified"** when a notice has no date or no action — it never guesses,
- the **original notice** beside the result, with its dates underlined and its actions in bold, so the student can check each one.

There is no account, and the notice is never saved.

## How it reads notices

The team has no paid AI service, so this version reads notices with **fixed rules** (`lib/notice.ts`). Think of it like a careful highlighter pen: it can only mark words that are already on the page. That is why it can never invent a date or an action. It finds:

- dates such as "15 November 2026", "Monday, 1 December", "15/11/2026", "next Friday", "within 7 days of registration", "tomorrow";
- actions such as "Please register…", "Students must submit…", or sentences that start with a verb like "Bring…".

A free AI model can be added later behind the same function, without changing the screen.

## Run it on your laptop

You need Node.js 20 or newer.

```bash
npm install        # once
npm run build      # build the app
npm start          # open http://localhost:3000
```

For development with automatic reload: `npm run dev`.

## Tests

```bash
npm test
```

15 automated tests check the focus view of the original notice (`tests/focus.test.ts`) and the Lab 6-1 examples (GWT-1, GWT-3, GWT-4, GWT-5), the Lab 6-2 rules (E2, E3), the three-sentence summary and the input checks (E1, E4, E5). Manual tests for Lab 11-1 are in the course folder `Lab11-1`.

## Assumptions to confirm with Teletubbies

| Rule in this version | Open question |
|---|---|
| Summary is at most 3 sentences | Q5 |
| Notices longer than 5,000 characters are refused with a message | A2 |
| A notice with no English letters gets "Only notices in English are supported for now." | Q2 |
| After an error, the notice stays in the box | Q14 |
| No outside AI service is used, so no third party receives the notice | Q11 |

## Privacy (US-07)

- The notice is read in memory and thrown away. No database, no file, no log line contains it.
- The server code has no logging of request bodies, including on errors.
- A warning near the notice box tells students not to paste personal information. It only warns; it does not check.

## Project layout

```
app/layout.tsx                 fonts (self-hosted), header, footer
app/page.tsx                   Home
app/notices/page.tsx           Notice Simplifier page
app/how-it-works, privacy, help  the information pages
app/not-found.tsx              page not found
app/api/summarise/route.ts     POST /api/summarise: checks the notice and returns the result
app/globals.css                the whole design system (light "studio" and dark "dusk" themes)
components/NoticeSimplifier.tsx  the tool: notice box, examples, loading, errors, result
components/SiteHeader.tsx      one header for every page, with the phone menu
lib/notice.ts                  the notice-reading rules
lib/focus.ts                   marks dates and actions inside the original notice
docs/design/                   UI requirements and design brief
design/                        the approved design drafts (design/site) and earlier explorations
public/icons/                  Phosphor icons (MIT)
tests/                         automated tests
```
