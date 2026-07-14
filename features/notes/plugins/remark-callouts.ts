import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'

const HEADER = /^\[!(\w+)\]\s*(.*)$/

export const remarkCallouts: Plugin<[]> = () => (tree) => {
  visit(tree, 'blockquote', (node: any) => {
    const first = node.children?.[0]
    const firstText = first?.type === 'paragraph' ? first.children?.[0] : undefined
    if (firstText?.type !== 'text') return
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
