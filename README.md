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

## Deploy — Cloudflare Pages

The site is a **static export**: `pnpm build` writes everything to the `out/` folder.
No server or functions are used.

**Option A, drag and drop (no terminal):**
Cloudflare dashboard → Workers & Pages → Create → Pages → *Upload assets* →
project name `audeo-baslp` → drag in the contents of `out/` (or the `Audeo_site_upload.zip`) → Deploy.
Site: `https://audeo-baslp.pages.dev`.

**Option B, from GitHub (auto-deploy on every push):**
Workers & Pages → Create → Pages → *Connect to Git* → pick the repo →
Framework preset **Next.js (Static HTML Export)**, build command `pnpm build`,
output directory `out`.

If you use a different project name or a custom domain, update `SITE_URL` in `/lib/subjects.ts`.
