import { describe, it, expect } from 'vitest'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import { remarkCallouts } from './remark-callouts'

const run = (md: string) => unified().use(remarkParse).use(remarkCallouts)
  .use(remarkRehype).use(rehypeStringify).processSync(md).toString()

describe('remarkCallouts', () => {
  it('converts [!warning] blockquote to a Callout, title=first line only, body preserved', () => {
    const html = run('> [!warning] Careful\n> body')
    expect(html).toContain('<Callout')
    expect(html).toContain('title="Careful"')
    expect(html).toMatch(/<Callout[^>]*>[\s\S]*<p>body<\/p>[\s\S]*<\/Callout>/)
  })
  it('leaves normal blockquotes alone', () => {
    expect(run('> just a quote')).toContain('<blockquote')
  })
})
