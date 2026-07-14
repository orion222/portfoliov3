import { defineConfig, defineCollection, s } from 'velite'
import { filePathToSlug } from './features/notes/lib/slug'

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
      path: s.path(), // content-relative path
      content: s.mdx(), // renderable component body
    })
    .transform((data) => ({
      ...data,
      updated: data.updated ?? data.created,
      slug: filePathToSlug(data.path + '.md'),
    })),
})

export default defineConfig({ root: 'content', collections: { notes } })
