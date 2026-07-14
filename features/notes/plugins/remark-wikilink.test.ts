import { describe, it, expect } from 'vitest'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import { remarkWikilink } from './remark-wikilink'
import { buildResolver } from '../lib/link-resolver'

const resolver = buildResolver([{ slug: 'a/b', title: 'Target', aliases: [] }])
const run = (md: string) => unified()
  .use(remarkParse).use(remarkWikilink, { resolver })
  .use(remarkRehype, { allowDangerousHtml: false })
  .use(rehypeStringify).processSync(md).toString()

describe('remarkWikilink', () => {
  it('rewrites a wikilink to a WikiLink element', () => {
    const html = run('See [[Target|the target]].')
    expect(html).toContain('<WikiLink')       // custom hName preserved as-is by hast stringify (case-sensitive MDX component mapping)
    expect(html).toContain('the target')
  })
})
