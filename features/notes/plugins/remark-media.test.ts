import { describe, it, expect } from 'vitest'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import { remarkMedia } from './remark-media'

const run = (md: string) => unified().use(remarkParse).use(remarkMedia)
  .use(remarkRehype).use(rehypeStringify).processSync(md).toString()

describe('remarkMedia', () => {
  it('image embed -> NoteImage', () => {
    expect(run('![[diagram.png]]')).toContain('<NoteImage')  // capitalized hName renders verbatim
  })
  it('video embed -> NoteVideo', () => {
    expect(run('![[clip.mp4]]')).toContain('<NoteVideo')
  })
  it('youtube url -> VideoEmbed', () => {
    expect(run('![](https://www.youtube.com/watch?v=dQw4w9WgXcQ)')).toContain('<VideoEmbed')
  })
})
