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
async function loadResolver() {
  const contentRoot = path.join(process.cwd(), 'content')
  const files = await fg('notes/**/*.md', { cwd: contentRoot })
  const notes = files.map((rel) => {
    const raw = fs.readFileSync(path.join(contentRoot, rel), 'utf8')
    const { data } = matter(raw)
    return {
      slug: filePathToSlug(rel),
      title: (data.title as string | undefined) ?? rel,
      aliases: (data.aliases as string[] | undefined) ?? [],
    }
  })
  return buildResolver(notes)
}

const resolver = await loadResolver() // top-level await in ESM config

// Base object schema (kept un-transformed so it can still be `.extend()`-ed —
// Zod's `.transform()` wraps a ZodObject in a ZodEffects, which has no `.extend()`).
const noteFrontmatterObject = s.object({
  title: s.string(),
  publish: s.boolean(),
  created: s.string(),
  updated: s.string().optional(),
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
    date: s.string(),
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
