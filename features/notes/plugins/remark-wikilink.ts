import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'
import type { Resolver } from '../lib/link-resolver'

const WIKILINK = /\[\[([^\]]+)\]\]/g

export const remarkWikilink: Plugin<[{ resolver: Resolver }]> = ({ resolver }) => (tree, file) => {
  visit(tree, 'text', (node: any, index, parent: any) => {
    if (!parent || index == null || !WIKILINK.test(node.value)) return
    WIKILINK.lastIndex = 0
    const out: any[] = []
    let last = 0
    for (const m of node.value.matchAll(WIKILINK)) {
      const [full, target] = m
      const start = m.index!
      if (start > last) out.push({ type: 'text', value: node.value.slice(last, start) })
      const r = resolver.resolve(target)
      if (!r.exists) file.message(`unresolved wikilink: [[${target}]]`)
      else if (r.ambiguous) file.message(`ambiguous wikilink (shortest slug chosen): [[${target}]]`)
      out.push({
        type: 'wikilink',
        data: { hName: 'WikiLink', hProperties: { href: r.href, exists: r.exists }, hChildren: [{ type: 'text', value: r.label }] },
      })
      last = start + full.length
    }
    if (last < node.value.length) out.push({ type: 'text', value: node.value.slice(last) })
    parent.children.splice(index, 1, ...out)
  })
}
