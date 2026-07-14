# portfoliov3 — Portfolio + Digital Garden

A single [Next.js](https://nextjs.org) (App Router) app that serves two equal-peer surfaces:

- a **portfolio** (home, project case studies, about), and
- a **digital garden** of interconnected notes authored in [Obsidian](https://obsidian.md) — with wikilinks, backlinks, tags, callouts, embedded media, RSS, and per-page social images.

Notes live in a dedicated Obsidian vault and are published to the site by a sync step; the build parses Obsidian-flavored Markdown and computes a link graph, so everything renders as a fully static site.

---

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router, React 19, React Server Components) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com) + `next-themes` (dark mode) |
| Content layer | [Velite](https://velite.js.org) (typed collections, Zod schema, MDX output) |
| Markdown | unified / remark / rehype + custom Obsidian plugins; [Shiki](https://shiki.style) code highlighting |
| Fonts | `next/font` — Space Grotesk (display) + Geist Sans/Mono, all self-hosted |
| Motion | [`motion`](https://motion.dev) (restrained, respects `prefers-reduced-motion`) |
| Social images | `next/og` (Satori) + `@next/third-parties` (YouTube facade) |
| Tests | Vitest + React Testing Library (unit/integration), Playwright (e2e) |
| Package manager | pnpm |

---

## Architecture at a glance

```
Obsidian vault (dedicated)          ← author here; `publish: true` gates what ships
   │  pnpm sync:notes  (filter publish:true → copy notes + assets, prune stale)
   ▼
content/notes/**  +  content/projects/**   ← committed to the repo, Git-versioned
   │  Velite (dev/build): custom remark plugins (wikilinks, callouts, media, highlights)
   │                      → prepare hook computes the link index (backlinks/orphans)
   ▼
.velite/  (typed collections + link-index.json)
   │  imported by App Router Server Components
   ▼
Next.js  →  fully static output (Vercel)
```

The **link index** (`slug → outbound / backlinks / orphans`) is the shared primitive behind backlinks, tags, and the garden home. It's built once at compile time; deferred features (full-text search, graph view) can read the same index later with no rework.

---

## Prerequisites

- **Node.js ≥ 20**
- **pnpm** (`corepack enable pnpm`)
- **Git LFS** — only if you publish local video (`.mp4/.webm/.mov`). Install once: `brew install git-lfs && git lfs install`. Image-only gardens don't need it.

---

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

`pnpm dev` runs the Velite content build automatically (watching `content/`) before Next starts.

Production build / preview:

```bash
pnpm build          # Velite build + Next static build
pnpm start          # serve the production build
```

> The repo ships with a couple of example notes/projects and **placeholder content** (About bio, hero copy, color palette). Replace these with your own before going public.

---

## Authoring & syncing notes

Notes are **not** written in this repo — they live in a **dedicated Obsidian vault**. You publish a curated subset into the repo with a sync script.

### 1. Mark a note for publishing

Add `publish: true` to a note's frontmatter. Only published notes are synced and rendered — everything else stays private in your vault.

Frontmatter schema (validated at build; a bad value fails the build):

| Field | Required | Purpose |
|---|---|---|
| `title` | yes | Display title |
| `publish` | yes | `true` to publish; anything else is skipped |
| `created` | yes | Publish/sort date — **`YYYY-MM-DD`** (validated) |
| `updated` | no | Drives "recently updated"; defaults to `created` (`YYYY-MM-DD`) |
| `tags` | no | Tag pages + filtering (normalized to lowercase) |
| `summary` | no | Card previews, `<meta>` description, RSS excerpt |
| `aliases` | no | Extra wikilink targets |

### 2. Folder path = URL

The folder structure under the vault's `notes/` root becomes the URL:
`notes/engineering/rust.md` → `/notes/engineering/rust`. Filenames are slugified (lowercase, spaces → `-`); a folder's `index.md` maps to the folder root.

### 3. Supported Obsidian syntax

- **Wikilinks** — `[[note]]`, `[[note|alias]]`, `[[note#heading]]` (resolved by name; broken/unpublished targets render as plain text with a build warning)
- **Image embeds** — `![[image.png]]`
- **Video embeds** — `![[clip.mp4]]` (`.mp4/.webm/.mov`, tracked via Git LFS)
- **YouTube / Vimeo** — a bare URL or `![](url)` becomes a lightweight click-to-load embed
- **Callouts** — `> [!note]`, `> [!warning]`, … (title from the first line, body preserved)
- **Highlights** — `==text==`
- Standard GitHub-flavored Markdown (tables, task lists, footnotes, fenced code)

### 4. Run the sync

Point `VAULT_PATH` at your vault and run:

```bash
VAULT_PATH="/path/to/your/garden-vault" pnpm sync:notes
```

The sync:
- copies every note with `publish: true` into `content/notes/` (preserving folders),
- copies any referenced image/video assets into `public/assets/notes/` (warns on files > 25 MB — use LFS or external hosting),
- **prunes** notes that are no longer published (it mirrors the published set, so un-publishing a note removes it on the next run).

Then review the diff and commit the `content/` changes. Vercel builds from the committed content — **your vault never needs to be accessible to CI.**

```bash
git add content/ public/assets/notes/
git commit -m "content: publish notes"
```

Project case studies live in the repo directly as `content/projects/*.mdx` (they can embed React components since they're MDX).

---

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | build/runtime | Absolute base URL for RSS, OG images, sitemap, and `metadataBase`. **Set this in production** — it falls back to `https://example.com`, which produces broken social/sitemap URLs if left unset. |
| `VAULT_PATH` | local only | Absolute path to your Obsidian vault, used only by `pnpm sync:notes`. Never needed in CI/Vercel. |

Create a `.env.local` for local development:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

---

## Project structure

```
app/
├─ (portfolio)/          # home, about, projects index + [slug] case studies
├─ (garden)/notes/       # notes index, [...slug] note pages, tags/[tag]
├─ feed.xml/route.ts     # RSS
├─ notes-og/[...slug]/   # OG images for notes (route-handler workaround for catch-all)
├─ sitemap.ts
└─ layout.tsx            # fonts, ThemeProvider, Nav, Footer, root metadata
features/
├─ notes/                # components + lib (slug, link-resolver, link-index, rss, toc) + remark plugins
├─ portfolio/            # ProjectCard, Hero, FeaturedProjects, RecentNotes, sort
└─ shared/               # ui (shadcn), chrome (Nav/Footer/ThemeToggle), motion
content/
├─ notes/                # synced from the vault (git-tracked)
└─ projects/             # MDX case studies
scripts/sync-notes.ts    # vault → content mirror
velite.config.ts         # collections, schema, remark/rehype pipeline, link-index prepare hook
public/assets/notes/     # synced note images/video (video via Git LFS)
```

---

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Dev server (runs Velite in watch mode) |
| `pnpm build` | Production build (Velite + Next) |
| `pnpm start` | Serve the production build |
| `pnpm sync:notes` | Sync published notes from `VAULT_PATH` into the repo |
| `pnpm velite` | Run the content build only |
| `pnpm test` | Unit/integration tests (Vitest) |
| `pnpm test:e2e` | End-to-end tests (Playwright) |
| `pnpm lint` | ESLint |

> **Heads up on `next dev`:** the wikilink resolver is computed when the Velite config first loads. After adding a brand-new note or renaming a title, restart the dev server so links resolve against the updated set.

---

## Deployment (Vercel)

This is a fully static Next.js app — any static-capable host works; Vercel is the smoothest.

1. **Publish content first.** Run `pnpm sync:notes` locally and commit the `content/` changes (Vercel builds from committed content, not your vault).
2. **Import the repo** into Vercel. The framework (Next.js), build command (`pnpm build`), and output are auto-detected.
3. **Set `NEXT_PUBLIC_SITE_URL`** in the Vercel project's Environment Variables to your production URL (otherwise RSS/OG/sitemap URLs point at `example.com`).
4. **Git LFS:** if you publish video, Vercel pulls LFS objects automatically — just ensure they're committed via LFS locally (`git lfs status`).
5. Push to the default branch (or open a PR) → Vercel builds and deploys.

**Publishing workflow, day to day:**

```
write in Obsidian → set publish: true → pnpm sync:notes → review diff → commit → push → Vercel deploys
```

---

## Testing

- **Unit / integration (Vitest):** pure logic (slug, wikilink resolver, link-index, RSS, sitemap, sort helpers), remark plugins, component renders, and a fixture-vault → build integration test.
- **End-to-end (Playwright):** note/tag/project pages, backlinks, nav, RSS, home. Runs against a real `pnpm build && pnpm start`.

```bash
pnpm test
pnpm test:e2e
```

---

## Roadmap (deferred)

Designed-for but intentionally out of v1 — the build-time link index is already shaped to support them:

- ⌘K full-text search (client index over the notes collection)
- Interactive graph view (global + per-note local graph, reading `link-index.json`)
- Math / LaTeX (KaTeX) and full-note transclusion (`![[note]]`)

**Before going public:** fill in the About bio, hero copy, and a signature color palette (currently the default neutral shadcn theme), and set `NEXT_PUBLIC_SITE_URL` (locally in `.env.local`, and in Vercel).
