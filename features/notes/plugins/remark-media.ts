import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'
import type { Root, Text } from 'mdast'
import type { Node } from 'unist'

const IMG = /\.(png|jpe?g|gif|webp|avif|svg)$/i
const VID = /\.(mp4|webm|mov)$/i
const EMBED = /!\[\[([^\]]+)\]\]/g

const youtube = (u: string) => u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/)?.[1]
const vimeo = (u: string) => u.match(/vimeo\.com\/(\d+)/)?.[1]

/**
 * Synthetic node injected in place of an Obsidian embed (`![[file]]`) or an
 * inline image whose URL points at a YouTube/Vimeo video. Consumed downstream
 * by `mdast-util-to-hast` via `data.hName`/`data.hProperties`, then rendered
 * by the matching component in `noteComponents`.
 */
interface MediaNode extends Node {
  type: 'media'
  data: {
    hName: 'NoteVideo' | 'NoteImage' | 'VideoEmbed'
    hProperties: Record<string, string>
  }
}

// Register the synthetic `media` node as valid phrasing content so it can
// replace `text`/`image` nodes in a parent's `children` array with full type
// safety (the same pattern remark/rehype plugins use to add custom nodes).
declare module 'mdast' {
  interface PhrasingContentMap {
    media: MediaNode
  }
}

type MediaOrText = MediaNode | Text

export const remarkMedia: Plugin<[], Root> = () => (tree) => {
  // 1) Obsidian embeds in text: ![[file]]
  visit(tree, 'text', (node, index, parent) => {
    if (!parent || index == null || !node.value.includes('![[')) return
    const out: MediaOrText[] = []
    let last = 0
    for (const m of node.value.matchAll(EMBED)) {
      const [full, name] = m
      const start = m.index!
      if (start > last) out.push({ type: 'text', value: node.value.slice(last, start) })
      const file = name.split('|')[0].trim()
      const src = `/assets/notes/${file}`
      if (VID.test(file)) out.push({ type: 'media', data: { hName: 'NoteVideo', hProperties: { src } } })
      else if (IMG.test(file)) out.push({ type: 'media', data: { hName: 'NoteImage', hProperties: { src, alt: file } } })
      else out.push({ type: 'text', value: full })
      last = start + full.length
    }
    if (last < node.value.length) out.push({ type: 'text', value: node.value.slice(last) })
    parent.children.splice(index, 1, ...out)
  })
  // 2) markdown image with a video URL: ![](youtube|vimeo)
  visit(tree, 'image', (node, index, parent) => {
    const yt = youtube(node.url); const vm = vimeo(node.url)
    if (!yt && !vm) return
    const media: MediaNode = {
      type: 'media',
      data: { hName: 'VideoEmbed', hProperties: { provider: yt ? 'youtube' : 'vimeo', id: (yt ?? vm)! } },
    }
    parent!.children[index!] = media
  })
}
