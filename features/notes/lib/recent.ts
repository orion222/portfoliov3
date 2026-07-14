// Sorts notes by `updated` descending for the `/notes` "Recently updated"
// list. Kept generic and decoupled from `#site/content`'s `Note` type — same
// approach as `features/notes/lib/tags.ts` — so it stays a pure, trivially
// testable function; callers just need objects with `updated` (sort key) and
// `slug` (tiebreak key).
export type Recent = { slug: string; updated: string }

export function sortByUpdated<T extends Recent>(notes: T[]): T[] {
  return [...notes].sort((a, b) => {
    const byUpdated = b.updated.localeCompare(a.updated)
    if (byUpdated !== 0) return byUpdated
    // `updated` values collide easily (e.g. multiple notes edited/authored on
    // the same day). Without a deterministic tiebreak, `Array#sort` output
    // for equal keys isn't guaranteed to be stable across engines/inputs, so
    // static builds could re-order ties from run to run. Break ties by slug
    // ascending so output is always reproducible.
    return a.slug.localeCompare(b.slug)
  })
}
