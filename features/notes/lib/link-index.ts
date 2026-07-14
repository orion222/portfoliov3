type N = { slug: string; title: string; summary?: string; outboundSlugs: string[] }
export function buildLinkIndex(notes: N[]) {
  const outbound: Record<string, string[]> = {}
  const backlinks: Record<string, { slug: string; title: string; summary?: string }[]> = {}
  const meta = new Map(notes.map((n) => [n.slug, n]))
  for (const n of notes) {
    outbound[n.slug] = n.outboundSlugs
    for (const target of n.outboundSlugs) {
      if (!meta.has(target)) continue
      ;(backlinks[target] ||= []).push({ slug: n.slug, title: n.title, summary: n.summary })
    }
  }
  const orphans = notes
    .filter((n) => (outbound[n.slug]?.length ?? 0) === 0 && (backlinks[n.slug]?.length ?? 0) === 0)
    .map((n) => n.slug)
  return { outbound, backlinks, orphans }
}
