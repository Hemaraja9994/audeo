# Audeo — Praxis Series · BASLP Audiology

Landing site for **Audeo**, the audiology MCQ question bank and companion to the book
*Praxis in Audiology: An MCQ Question Bank for BASLP Entrance and Job-Entry Examinations*.
Sister site to [Praxis SLP](https://praxis-slp.vercel.app/).

Built with Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui and lucide-react.
No analytics, no trackers, no external data calls. Fonts (Inter, Lora) are bundled locally.

## Run it

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # production build
pnpm start    # serve the production build
```

## Editing content

**All text content lives in [`/lib/subjects.ts`](lib/subjects.ts)**: the 14 subjects and their
MCQ/chapter counts, the stats strip, the four feature cards, the quality-standards list and the
contributor groups (Technical & Design, and Content & Editorial). Both headings appear in the team grid and the footer. Edit that one file;
totals (2,000 MCQs, 71 chapters) are calculated automatically.

## Routes

| Route      | What it is                                              |
|------------|---------------------------------------------------------|
| `/`        | Landing page (`#features`, `#subjects`, `#quality`, `#team`) |
| `/login`   | Log-in form (stub — nothing is sent yet)                |
| `/signup`  | Sign-up form (stub — nothing is sent yet)               |
| `/install` | How to install the PWA on Android, iPhone/iPad and desktop |
| `/report`  | Printable performance report (overall, date range or one test); “Download PDF” uses the browser’s Save as PDF |

`public/_headers` sets Cloudflare caching and security headers.

## Design tokens — the audiogram palette

Defined as CSS variables in `app/globals.css` and mapped in `tailwind.config.ts`.

| Token        | Light     | Dark      | Use                              |
|--------------|-----------|-----------|----------------------------------|
| `brand`      | `#1E1424` | `#FFC629` | Main button fill (aubergine / yellow) |
| `right-ink`  | `#dc2626` | `#f87171` | Red text/icons                   |
| `right-tint` | `#fef2f2` | dark wash | Section wash                     |
| `left`       | `#2563eb` | `#2563eb` | Blue fill (left ear)             |
| `left-ink`   | `#2563eb` | `#60a5fa` | Blue text, icons, links, focus   |
| `left-tint`  | `#eff6ff` | dark wash | Alternating section wash         |
| `ink`        | `#0f172a` | `#f1f5f9` | Body text                        |
| `mute`       | `#64748b` | `#94a3b8` | Captions                         |

Button fills stay at the 600 shade in dark mode so white text keeps ≥ 4.5:1 contrast.

## Exams, scorecards and the coordinator panel (from Praxis SLP)

| Route | What it is |
|---|---|
| `/mock` | Full mock exam (default 100 items / 120 min, items in proportion to the bank, optional negative marking) or a 15-item quick paper |
| `/tests` | Tests scheduled by coordinators: time window, one attempt, optional access code; results hidden until released |
| `/scorecard?id=` | Printable scorecard PDF for a mock or test, with subject-wise analysis and a QR code |
| `/verify?id=` | Public check that a scorecard is genuine (name and marks only) |
| `/history` | Every paper the student has taken |
| `/mistakes` | Items still answered wrong, with answers and explanations; “Practise these now” |
| `/admin` | Coordinator panel: overview, scheduled tests (ranked CSV, item analysis), question bank (edit, hide, Excel upload/download), reported items, users and roles, settings |
| `/join` | Faculty enter the coordinator code to become coordinators |

**Becoming admin:** in Cloudflare → Workers → `audeo` → Settings → Variables and secrets, add a plain-text variable `ADMIN_EMAILS` with your email (comma-separate several). Sign up or log in with that email and the **Coordinator panel** link appears. In Admin → Settings, set a coordinator code and share `/join` with faculty.

**Database:** the new tables (`settings`, `user_roles`, `scheduled_tests`, `question_overrides`, `question_reports`, `question_draws`) are created by the Worker on first use, so no terminal step is needed. `migrations/0002_coordinator.sql` holds the same statements for reference.

**Question-bank protection:** daily question limit per student (default 400, Admin → Settings), copying, right-click and printing blocked on live papers, and the student's email watermarked across the questions. Coordinator edits are stored in D1 and override `data/questions.json` without a redeploy.

## Arcade look and game layer

The site uses a light, Praxis SLP-style layout in Audeo colours (aubergine hero band with dots and a curved edge, white cards), Inter for text and Bricolage Grotesque for headings (bundled locally). Dark mode is still available from the header toggle. Game elements keep the chunky press-in buttons and pop-in animations (`app/globals.css`, classes starting `arcade-`).

`lib/game.ts` adds XP and levels, a daily streak, a combo multiplier (×1–×5), badges, Web Audio sound effects and confetti. These rewards live in the browser’s localStorage only; they never change scores saved on the server. A shared leaderboard is not built yet because it needs a new table and a privacy decision (names shown to other students).

`GET /api/report` (`worker/report.ts`, built by `lib/report.ts`) returns the signed-in student’s own report data: accuracy by subject, Bloom level and difficulty, test history, weakest chapters and items still answered wrong.

## PWA

`app/manifest.ts` (name/short_name "Audeo", theme `#dc2626`, background `#ffffff`),
icons in `/public` (SVG source plus PNG renders), and a small same-origin service worker in
`/public/sw.js`.

## Accounts and practice

Sign-up, log-in, log-out, password change and password reset are real. Passwords are stored only as salted hashes in Cloudflare D1. Each new account is shown a recovery code once; that code resets the password without email. If the secrets `RESEND_API_KEY` and `RESET_FROM` are set, “Email me a link” also sends a 30-minute link.

Scores, streaks and flags are saved per account. The practice bank is the full book: 2,000 MCQs across the 14 subjects and 71 chapters, in `data/questions.json`. That file is imported only by the Worker, so the answer key stays on the server. The landing page ships three of those items for the public demo. The dashboard counts the items the Worker actually loaded.

## Deploy — Cloudflare Workers

`pnpm build` writes the pages to `out/`. `worker/index.ts` answers `/api/*` and the rest of the site is static. The live name is `audeo`, which serves `https://audeo.praxis-series.workers.dev`.

`wrangler.jsonc` already names the live D1 database `audeo-db` (`f7844e8a-bb74-4446-bdd3-4b0ff1ccb1a3`). Keep that `d1_databases` binding. Preview builds use a separate database, `audeo-preview`, so a pull-request preview does not write to the live accounts. Cloudflare Workers Builds deploys the Worker; it does not apply D1 migrations. If accounts are not ready yet, apply the existing migration once:

```bash
npx wrangler d1 migrations apply audeo-db --remote
```

The question bank does not need a migration. It is part of the Worker bundle.

Do not commit `.dev.vars`, `.wrangler`, or any API key. Optional email reset, only after a free Resend account and a verified sender:

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put RESET_FROM
```

`RESET_FROM` looks like `Audeo <you@your-domain.com>`.

Passwords use 8,000 PBKDF2 iterations so a log-in finishes inside the free Workers CPU limit (10 ms). Rate limits slow repeated guesses.
