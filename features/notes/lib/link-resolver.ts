type NoteRef = { slug: string; title: string; aliases: string[] }
export type Resolved = { href: string; label: string; exists: boolean; ambiguous: boolean }

const norm = (s: string) => s.toLowerCase().trim()
const fileName = (slug: string) => slug.split('/').pop() ?? slug

export function buildResolver(notes: NoteRef[]) {
  const byKey = new Map<string, NoteRef[]>()
  const add = (key: string, n: NoteRef) => {
    const k = norm(key)
    byKey.set(k, [...(byKey.get(k) ?? []), n])
  }
  for (const n of notes) {
    add(n.title, n)
    add(fileName(n.slug), n)
    n.aliases.forEach((a) => add(a, n))
  }
  return {
    resolve(target: string): Resolved {
      const [beforeAlias, alias] = target.split('|')
      const [name, heading] = beforeAlias.split('#')
      const matches = byKey.get(norm(name)) ?? []
      const label = alias?.trim() || name.trim()
      if (matches.length === 0) return { href: '#', label, exists: false, ambiguous: false }
      const chosen = [...matches].sort((a, b) => a.slug.length - b.slug.length)[0]
      const hash = heading ? `#${norm(heading).replace(/\s+/g, '-')}` : ''
      return { href: `/notes/${chosen.slug}${hash}`, label, exists: true, ambiguous: matches.length > 1 }
    },
  }
}
export type Resolver = ReturnType<typeof buildResolver>
