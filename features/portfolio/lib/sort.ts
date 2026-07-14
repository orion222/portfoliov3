// Sorts projects by `date` descending for the `/projects` index. Kept
// generic and decoupled from `#site/content`'s `Project` type — same
// approach as `features/notes/lib/recent.ts` — so it stays a pure, trivially
// testable function; callers just need objects with `date` (sort key) and
// `slug` (tiebreak key).
export type Dated = { slug: string; date: string }

export function sortByDate<T extends Dated>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date)
    if (byDate !== 0) return byDate
    // `date` values collide easily (e.g. multiple projects shipped the same
    // day). Without a deterministic tiebreak, `Array#sort` output for equal
    // keys isn't guaranteed to be stable across engines/inputs, so static
    // builds could re-order ties from run to run. Break ties by slug
    // ascending so output is always reproducible.
    return a.slug.localeCompare(b.slug)
  })
}
