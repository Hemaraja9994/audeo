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

**Landing copy lives in [`/lib/subjects.ts`](lib/subjects.ts)**: the 14 subjects and their
MCQ/chapter counts, the stats strip, the four feature cards, the quality-standards list and the
editorial team (whose order also drives the footer contributors line). Edit that one file;
totals (2,000 MCQs, 71 chapters) are calculated automatically.

**Sample questions live in [`/lib/bank.ts`](lib/bank.ts).** The study desk practises this reviewed
sample (every subject is represented). The landing page still states the book total of 2,000.
Replace the `ITEMS` array when the full bank is ready; the desk does not need a rewrite.

Accounts and scores are stored in the browser (`localStorage`), not on a server. They survive
refresh and an installed PWA on that device. They do not travel to another phone, and there is
no password-reset email. Nothing in the account is sent off the device.

## Routes

| Route      | What it is                                              |
|------------|---------------------------------------------------------|
| `/`          | Landing page (`#try`, `#features`, `#subjects`, `#quality`, `#team`) |
| `/signup`    | Create an account saved in this browser                      |
| `/login`     | Log in on the same device                                    |
| `/study`     | Study desk: continue, weekly set, accuracy, mistakes         |
| `/learn`     | Subjects and sample chapters                                 |
| `/practice`  | Build a filtered practice set                                |
| `/mock`      | Timed sample paper with a subject-wise score                 |
| `/weekly`    | This week's set (a new mix each Monday)                      |
| `/progress`  | Scores, sittings and flagged concerns                        |
| `/install`   | How to install the PWA on Android, iPhone/iPad and desktop   |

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

## Deploy — Cloudflare Workers

The site is a **static export**: `pnpm build` writes everything to the `out/` folder.
Accounts and scores stay in the visitor’s browser. There is no database and no server function.

The live site is the Worker named `audeo` (`wrangler.jsonc`). From this folder, after
`pnpm install` and `npx wrangler login`:

```bash
pnpm deploy
```

That builds the site and publishes it to https://audeo.praxis-series.workers.dev/.
There is no GitHub Action in this repo, so a push does not deploy by itself.

`SITE_URL` in `/lib/subjects.ts` should stay in step with that address.
