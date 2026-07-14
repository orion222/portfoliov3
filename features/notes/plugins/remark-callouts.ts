import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'
import type { Root } from 'mdast'

const HEADER = /^\[!(\w+)\]\s*(.*)$/

export const remarkCallouts: Plugin<[], Root> = () => (tree) => {
  visit(tree, 'blockquote', (node) => {
    const first = node.children[0]
    if (!first || first.type !== 'paragraph') return
    const firstText = first.children[0]
    if (!firstText || firstText.type !== 'text') return
    const nl = firstText.value.indexOf('\n')
    const firstLine = nl === -1 ? firstText.value : firstText.value.slice(0, nl)
    const m = HEADER.exec(firstLine)
    if (!m) return
    const [, type, title] = m
    firstText.value = nl === -1 ? '' : firstText.value.slice(nl + 1)
    if (!firstText.value) {
      first.children.shift()
      if (first.children.length === 0) node.children.shift()
    }
    node.data = { hName: 'Callout', hProperties: { type: type.toLowerCase(), title: title || '' } }
  })
}
