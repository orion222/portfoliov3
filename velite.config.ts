import { defineConfig, defineCollection, s } from 'velite'

const notes = defineCollection({
  name: 'Note',
  pattern: 'notes/**/*.md',
  schema: s.object({ title: s.string() }),
})

export default defineConfig({
  root: 'content',
  collections: { notes },
})
