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
editorial team (whose order also drives the footer contributors line). Edit that one file;
totals (2,000 MCQs, 71 chapters) are calculated automatically.

## Routes

| Route      | What it is                                              |
|------------|---------------------------------------------------------|
| `/`        | Landing page (`#features`, `#subjects`, `#quality`, `#team`) |
| `/login`   | Log-in form (stub — nothing is sent yet)                |
| `/signup`  | Sign-up form (stub — nothing is sent yet)               |
| `/install` | How to install the PWA on Android, iPhone/iPad and desktop |

`public/_headers` sets Cloudflare caching and security headers.

## Design tokens — the audiogram palette

Defined as CSS variables in `app/globals.css` and mapped in `tailwind.config.ts`.

| Token        | Light     | Dark      | Use                              |
|--------------|-----------|-----------|----------------------------------|
| `right`      | `#dc2626` | `#dc2626` | Primary CTA fill (right ear, red) |
| `right-ink`  | `#dc2626` | `#f87171` | Red text/icons                   |
| `right-tint` | `#fef2f2` | dark wash | Section wash                     |
| `left`       | `#2563eb` | `#2563eb` | Blue fill (left ear)             |
| `left-ink`   | `#2563eb` | `#60a5fa` | Blue text, icons, links, focus   |
| `left-tint`  | `#eff6ff` | dark wash | Alternating section wash         |
| `ink`        | `#0f172a` | `#f1f5f9` | Body text                        |
| `mute`       | `#64748b` | `#94a3b8` | Captions                         |

Button fills stay at the 600 shade in dark mode so white text keeps ≥ 4.5:1 contrast.

## PWA

`app/manifest.ts` (name/short_name "Audeo", theme `#dc2626`, background `#ffffff`),
icons in `/public` (SVG source plus PNG renders), and a small same-origin service worker in
`/public/sw.js`.

## Accounts and practice

Sign-up, log-in, log-out, password change and password reset are real. Passwords are stored only as salted hashes in Cloudflare D1. Each new account is shown a recovery code once; that code resets the password without email. If the secrets `RESEND_API_KEY` and `RESET_FROM` are set, “Email me a link” also sends a 30-minute link.

Scores, streaks and flags are saved per account. The open practice set has one item for every chapter of the 14 subjects. The book still contains 2,000 MCQs; the site says so, and the dashboard counts only the items that are actually loaded.

## Deploy — Cloudflare Workers

`pnpm build` writes the pages to `out/`. `worker/index.ts` answers `/api/*` and the rest of the site is static. The live name is `audeo`, which serves `https://audeo.praxis-series.workers.dev`.

Accounts stay switched off until a real database is attached. `wrangler.jsonc` deliberately has no database id: a made-up id makes the Cloudflare Git build fail immediately.

From the project folder, after `npx wrangler login`:

```bash
npx wrangler d1 create audeo-db
```

Copy the `database_id` it prints. In `wrangler.jsonc`, just above `"observability"`, add:

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "audeo-db",
    "database_id": "paste-the-printed-id-here",
    "migrations_dir": "migrations"
  }
],
```

Then:

```bash
npx wrangler d1 migrations apply audeo-db --remote
npx wrangler deploy
```

Do not commit `.dev.vars`, `.wrangler`, or any API key. Optional email reset, only after a free Resend account and a verified sender:

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put RESET_FROM
```

`RESET_FROM` looks like `Audeo <you@your-domain.com>`.

Passwords use 8,000 PBKDF2 iterations so a log-in finishes inside the free Workers CPU limit (10 ms). Rate limits slow repeated guesses.
