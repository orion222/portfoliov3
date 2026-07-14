import type { Resolver } from './link-resolver'

const WIKILINK = /\[\[([^\]]+)\]\]/g

export function collectOutboundSlugs(markdown: string, resolver: Resolver): string[] {
  const found = new Set<string>()
  for (const m of markdown.matchAll(WIKILINK)) {
    const r = resolver.resolve(m[1])
    if (r.exists) found.add(r.href.replace(/^\/notes\//, '').split('#')[0])
  }
  return [...found]
}
