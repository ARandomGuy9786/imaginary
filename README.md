# IMAGINARY — Notice Simplifier

Built by **ROCKER NIKIVII** (Min Htet Aung 6705140054, Lin Khant Pyae 6705140055, Nay Linn Htin 6705140047) for the Customer Team **Teletubbies**. Course 192-304 Agile Software Development.

A student pastes a university notice. The page shows:

- a short **summary** (at most three sentences, copied from the notice),
- every **date and deadline**, each with a label saying what it is for,
- every **action** the student must take,
- **"None identified"** when a notice has no date or no action — it never guesses,
- the **original notice** beside the result, so the student can check it.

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

12 automated tests check the Lab 6-1 examples (GWT-1, GWT-3, GWT-4, GWT-5), the Lab 6-2 rules (E2, E3), the three-sentence summary and the input checks (E1, E4, E5). Manual tests for Lab 11-1 are in the course folder `Lab11-1`.

## Assumptions to confirm with Teletubbies

| Rule in this version | Open question |
|---|---|
| Summary is at most 3 sentences | Q5 |
| Notices longer than 5,000 characters are refused with a message | A2 |
| A notice with no English letters gets "Only notices written in English are supported for now" | Q2 |
| After an error, the notice stays in the box | Q14 |
| No outside AI service is used, so no third party receives the notice | Q11 |

## Privacy (US-07)

- The notice is read in memory and thrown away. No database, no file, no log line contains it.
- The server code has no logging of request bodies, including on errors.
- A warning near the notice box tells students not to paste personal information. It only warns; it does not check.

## Project layout

```
app/page.tsx                  page layout, header and footer
components/NoticeSimplifier.tsx  the notice box, buttons, loading, errors and results
app/api/summarise/route.ts    POST /api/summarise — checks the notice and returns the result
lib/notice.ts                 the notice-reading rules
tests/notice.test.ts          automated tests
```
