# Product

IMAGINARY — AI Student Life Assistant. This first release is the **Notice Simplifier**.
Facts here come from the team's confirmed course documents (Requirement Summary, Lab 5-2 user stories, Lab 6-1 criteria, Lab 6-2 Customer review, Lab 7-2 Product Goal), not from new interviews.

## Platform

web

## Stack

Next.js 16 (App Router), React 19, TypeScript, plain CSS. Vitest for tests. No database for notices.

## Users

International university students in Thailand who read English but find official university notices dense, formal and easy to misread. They use a phone on campus and a laptop at home. Customer (Product Owner): the student team Teletubbies.

## Product Purpose

Product Goal (Lab 7-2): IMAGINARY helps international university students in Thailand understand university notices and everyday-life information in simple English, without an account. It gives guidance, not official decisions, and never invents a date or action.

## Positioning

A careful reader, not an oracle: it pulls out what a notice says (summary, labelled deadlines, actions) and shows the original beside it so the student can check. Students should come away calmer and certain of what to do by when.

## Operating Context

Operate mode. A student pastes a notice they just received (email, LINE group, notice board photo transcribed), reads the result once, and acts. Short, high-stakes sessions: a missed deadline or action can really hurt a student (Customer, Lab 6-2).

## Capabilities and Constraints

- Reads notices with fixed rules (no paid AI service); every date and action is copied from the notice.
- Summary at most 3 sentences; dates labelled; "None identified" when a section is empty; relative times shown as written.
- No account, nothing stored or logged; privacy warning before Submit (warn only).
- English notices only for now; 5,000-character limit.
- Must work on phones (from 360 px) and laptops, in light and dark device themes.

## Brand Commitments

- The product name IMAGINARY in capitals. "Guidance, not an official decision" must stay visible.
- Owner's design references for this round (5 Dec 2026): *Madvillainy* cover, a white studio race-car album cover, a dusk pixel-art castle landscape, a black-and-white zoom-blur photo of a figure on a bridge, and a grainy airbrushed psychedelic sky.

## Evidence on Hand

No real users or usage data yet. Example notices from Lab 6-1 (scholarship, Thai course, exam timetable, Wi-Fi).

## Product Principles

1. Never invent: show only what the notice says.
2. Deadlines and actions first; the student should know what to do and by when at a glance.
3. The original notice is always one glance away.
4. Calm and plain: short sentences, no jargon.

## Accessibility & Inclusion

Readers whose first language is not English: plain words, generous size, high contrast, no meaning by colour alone. Keyboard and screen-reader friendly. Respect reduced motion.
