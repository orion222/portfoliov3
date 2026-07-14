import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'

const IMG = /\.(png|jpe?g|gif|webp|avif|svg)$/i
const VID = /\.(mp4|webm|mov)$/i
const EMBED = /!\[\[([^\]]+)\]\]/g

const youtube = (u: string) => u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/)?.[1]
const vimeo = (u: string) => u.match(/vimeo\.com\/(\d+)/)?.[1]

export const remarkMedia: Plugin<[]> = () => (tree) => {
  // 1) Obsidian embeds in text: ![[file]]
  visit(tree, 'text', (node: any, index, parent: any) => {
    if (!parent || index == null || !node.value.includes('![[')) return
    const out: any[] = []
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
  visit(tree, 'image', (node: any, index, parent: any) => {
    const yt = youtube(node.url); const vm = vimeo(node.url)
    if (!yt && !vm) return
    parent.children[index!] = {
      type: 'media',
      data: { hName: 'VideoEmbed', hProperties: { provider: yt ? 'youtube' : 'vimeo', id: yt ?? vm } },
    }
  })
}
