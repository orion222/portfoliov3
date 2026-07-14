// Groups notes by tag for the `/notes/tags/[tag]` index pages.
//
// Kept generic and decoupled from `#site/content`'s `Note` type so it stays a
// pure, easily-testable function — callers just need objects with `tags`
// (for the grouping key) and `updated` (for within-group ordering).
export type Taggable = { tags: string[]; updated: string }
export type TagGroup<T extends Taggable> = { tag: string; notes: T[] }

// Tags are normalized at the Velite source (trim + lowercase + dedupe), but we
// normalize again here so the helper is robust to any input and so `Rust`,
// `rust `, and `rust` can never produce distinct groups that would collide as
// duplicate static routes on case-insensitive filesystems.
const normalizeTag = (tag: string) => tag.trim().toLowerCase()

export function groupByTag<T extends Taggable>(notes: T[]): TagGroup<T>[] {
  const byTag = new Map<string, T[]>()
  for (const note of notes) {
    for (const rawTag of note.tags) {
      const tag = normalizeTag(rawTag)
      const group = byTag.get(tag)
      if (group) {
        // A single note listing the same tag twice pre-normalization (e.g.
        // `['Rust', 'rust']`) shouldn't appear twice in one group.
        if (!group.includes(note)) group.push(note)
      } else byTag.set(tag, [note])
    }
  }

  return [...byTag.entries()]
    .map(([tag, tagNotes]) => ({
      tag,
      notes: [...tagNotes].sort((a, b) => b.updated.localeCompare(a.updated)),
    }))
    .sort((a, b) => a.tag.localeCompare(b.tag))
}

export function allTags<T extends Taggable>(notes: T[]): string[] {
  const tags = new Set<string>()
  for (const note of notes) {
    for (const tag of note.tags) tags.add(normalizeTag(tag))
  }
  return [...tags].sort((a, b) => a.localeCompare(b))
}
