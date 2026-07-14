// Flattens the nested heading tree produced by Velite's `s.toc()` field
// (mdast-util-toc's `{ title, url, items }[]` shape) into the flat
// `{ depth, text, id }[]` shape the `Toc` component renders.
//
// `url` is `#<slug>` where `<slug>` comes from github-slugger — the same
// algorithm `rehype-slug` uses to assign heading `id`s in the rendered MDX,
// so these ids line up with real in-page anchors.
//
// Depth isn't carried on each entry (nesting encodes it instead), so we
// synthesize it from nesting level. Note bodies start their headings at
// `<h2>` (the note title itself renders as `<h1>`), so the top level starts
// at depth 2.
export type TocEntry = { title: string; url: string; items: TocEntry[] }
export type Heading = { depth: number; text: string; id: string }

export function flattenToc(entries: TocEntry[] | undefined | null, depth = 2): Heading[] {
  if (!entries) return []
  return entries.flatMap((entry) => [
    { depth, text: entry.title, id: entry.url.replace(/^#/, '') },
    ...flattenToc(entry.items, depth + 1),
  ])
}
