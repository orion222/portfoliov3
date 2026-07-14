import fs from 'node:fs'
import path from 'node:path'
import fg from 'fast-glob'
import matter from 'gray-matter'
import { defineConfig, defineCollection, s } from 'velite'
import rehypeShiki from '@shikijs/rehype'
import rehypeSlug from 'rehype-slug'
import remarkFlexibleMarkers from 'remark-flexible-markers'
import { filePathToSlug } from './features/notes/lib/slug'
import { buildResolver } from './features/notes/lib/link-resolver'
import { collectOutboundSlugs } from './features/notes/lib/collect-links'
import { buildLinkIndex } from './features/notes/lib/link-index'
import { remarkWikilink } from './features/notes/plugins/remark-wikilink'
import { remarkCallouts } from './features/notes/plugins/remark-callouts'
import { remarkMedia } from './features/notes/plugins/remark-media'

// Build the wikilink resolver from a first pass over raw frontmatter/titles,
// so it's available before the collection's markdown/schema pipeline runs.
//
// Only `publish: true` notes are included: an unpublished note is not a
// valid link target, so a wikilink pointing at one must resolve as
// non-existent (rendered as plain text + build warning), same as a link to a
// note that doesn't exist at all.
async function loadResolver() {
  const contentRoot = path.join(process.cwd(), 'content')
  const files = await fg('notes/**/*.md', { cwd: contentRoot })
  const notes = files
    .map((rel) => {
      const raw = fs.readFileSync(path.join(contentRoot, rel), 'utf8')
      return { rel, data: matter(raw).data }
    })
    .filter(({ data }) => data.publish === true)
    .map(({ rel, data }) => ({
      slug: filePathToSlug(rel),
      title: (data.title as string | undefined) ?? rel,
      aliases: (data.aliases as string[] | undefined) ?? [],
    }))
  return buildResolver(notes)
}

const resolver = await loadResolver() // top-level await in ESM config

// Validates a `YYYY-MM-DD` date string without reformatting it: Velite's
// built-in `s.isodate()` re-stringifies via `new Date(v).toISOString()`,
// which would turn `2026-01-02` into `2026-01-02T00:00:00.000Z` and change
// the value every consumer (RSS `pubDate`, `localeCompare` date sorts,
// rendered dates) already relies on. A plain regex keeps the string exactly
// as authored while still failing the build on anything malformed.
const isoDateString = () => s.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD')

// Base object schema (kept un-transformed so it can still be `.extend()`-ed —
// Zod's `.transform()` wraps a ZodObject in a ZodEffects, which has no `.extend()`).
const noteFrontmatterObject = s.object({
  title: s.string(),
  publish: s.boolean(),
  created: isoDateString(),
  updated: isoDateString().optional(),
  tags: s.array(s.string()).default([]),
  summary: s.string().optional(),
  aliases: s.array(s.string()).default([]),
})

export const noteFrontmatter = noteFrontmatterObject.transform((data) => ({
  ...data,
  updated: data.updated ?? data.created,
}))

const notes = defineCollection({
  name: 'Note',
  pattern: 'notes/**/*.md',
  schema: noteFrontmatterObject
    .extend({
      // Normalize tags (trim + lowercase + dedupe) at the source so every
      // consumer — the resolver, `groupByTag`, the `/notes/tags/[tag]` routes,
      // and RSS — sees consistent keys. Without this, `Rust` and `rust` would
      // generate two static params that silently collide on case-insensitive
      // filesystems (macOS/Windows), overwriting each other with no build error.
      tags: s
        .array(s.string())
        .default([])
        .transform((arr) => [...new Set(arr.map((t) => t.trim().toLowerCase()))]),
      path: s.path(), // content-relative path
      content: s.mdx(), // renderable component body
      toc: s.toc(), // heading tree ({title,url,items}[]) for the Toc sidebar
      outboundSlugs: s.raw().transform((raw) => collectOutboundSlugs(raw, resolver)),
    })
    .transform((data) => ({
      ...data,
      updated: data.updated ?? data.created,
      slug: filePathToSlug(data.path + '.md'),
    })),
})

const projects = defineCollection({
  name: 'Project',
  pattern: 'projects/**/*.mdx',
  schema: s.object({
    title: s.string(),
    summary: s.string(),
    date: isoDateString(),
    cover: s.image().optional(),
    tags: s.array(s.string()).default([]),
    slug: s.slug('projects'),
    content: s.mdx(),
  }),
})

export default defineConfig({
  root: 'content',
  collections: { notes, projects },
  // NOTE: `content` uses `s.mdx()`, which reads plugins from the `mdx` config
  // key (not `markdown`, which only applies to `s.markdown()` string fields).
  mdx: {
    remarkPlugins: [remarkMedia, [remarkWikilink, { resolver }], remarkCallouts, remarkFlexibleMarkers],
    // rehypeSlug runs before rehypeShiki so headings get `id`s (via the same
    // github-slugger algorithm `s.toc()` uses internally) that the Toc
    // component's anchor links resolve against.
    rehypePlugins: [rehypeSlug, [rehypeShiki, { themes: { light: 'github-light', dark: 'github-dark' } }]],
  },
  prepare: (data) => {
    // Enforce the `publish: true` gate at the data layer, not just upstream
    // in `scripts/sync-notes.ts`. Filtering here means every consumer of
    // `#site/content`'s `notes` (note/tag/garden pages, RSS, sitemap, OG
    // images) automatically sees published-only notes, with no per-consumer
    // filtering to forget. Must happen before the link index is built so
    // backlinks/orphans are computed from the published set too — an
    // unpublished note can't appear as a backlink target for a published one.
    data.notes = data.notes.filter((n) => n.publish === true)
    const idx = buildLinkIndex(
      data.notes.map((n) => ({
        slug: n.slug,
        title: n.title,
        summary: n.summary,
        outboundSlugs: n.outboundSlugs ?? [],
      }))
    )
    const dir = path.join(process.cwd(), '.velite')
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'link-index.json'), JSON.stringify(idx))
  },
})
