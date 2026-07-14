import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'
import type { Root, Text } from 'mdast'
import type { Node } from 'unist'
import type { Resolver } from '../lib/link-resolver'

const WIKILINK = /\[\[([^\]]+)\]\]/g

/**
 * Synthetic node injected in place of a resolved `[[wikilink]]`. Consumed
 * downstream by `mdast-util-to-hast` via `data.hName`/`data.hProperties`/
 * `data.hChildren`, then rendered by the `WikiLink` component.
 */
interface WikilinkNode extends Node {
  type: 'wikilink'
  data: {
    hName: 'WikiLink'
    hProperties: { href: string; exists: boolean }
    hChildren: [Text]
  }
}

// Register the synthetic `wikilink` node as valid phrasing content so it can
// replace `text` nodes in a parent's `children` array with full type safety.
declare module 'mdast' {
  interface PhrasingContentMap {
    wikilink: WikilinkNode
  }
}

type WikilinkOrText = WikilinkNode | Text

export const remarkWikilink: Plugin<[{ resolver: Resolver }], Root> = ({ resolver }) => (tree, file) => {
  visit(tree, 'text', (node, index, parent) => {
    if (!parent || index == null || !WIKILINK.test(node.value)) return
    WIKILINK.lastIndex = 0
    const out: WikilinkOrText[] = []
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
