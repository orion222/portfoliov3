import { describe, it, expect } from 'vitest'
import { buildRssXml } from './rss'

type TestNote = { slug: string; title: string; summary?: string; updated: string }

const siteUrl = 'https://example.com'

describe('buildRssXml', () => {
  it('produces a valid RSS 2.0 document that parses as XML', () => {
    const notes: TestNote[] = [{ slug: 'a', title: 'A', updated: '2026-01-01' }]
    const xml = buildRssXml(notes, siteUrl)
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    expect(doc.querySelector('parsererror')).toBeNull()
  })

  it('contains the rss version="2.0" root element', () => {
    const xml = buildRssXml([], siteUrl)
    expect(xml).toContain('<rss version="2.0"')
  })

  it('emits exactly one <item> per note', () => {
    const notes: TestNote[] = [
      { slug: 'a', title: 'A', updated: '2026-01-01' },
      { slug: 'b', title: 'B', updated: '2026-01-05' },
      { slug: 'c', title: 'C', updated: '2026-01-10' },
    ]
    const xml = buildRssXml(notes, siteUrl)
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    expect(doc.querySelectorAll('item')).toHaveLength(3)
  })

  it('orders items by updated descending, most recent first', () => {
    const notes: TestNote[] = [
      { slug: 'old', title: 'Old', updated: '2026-01-01' },
      { slug: 'newest', title: 'Newest', updated: '2026-01-10' },
      { slug: 'mid', title: 'Mid', updated: '2026-01-05' },
    ]
    const xml = buildRssXml(notes, siteUrl)
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    const titles = [...doc.querySelectorAll('item > title')].map((el) => el.textContent)
    expect(titles).toEqual(['Newest', 'Mid', 'Old'])
  })

  it('builds link and guid from siteUrl + /notes/<slug>', () => {
    const notes: TestNote[] = [{ slug: 'foo/bar', title: 'Foo', updated: '2026-01-01' }]
    const xml = buildRssXml(notes, siteUrl)
    expect(xml).toContain('<link>https://example.com/notes/foo/bar</link>')
    expect(xml).toContain('<guid>https://example.com/notes/foo/bar</guid>')
  })

  it('uses summary as description, falling back to empty string', () => {
    const notes: TestNote[] = [
      { slug: 'with-summary', title: 'Has Summary', summary: 'A short summary.', updated: '2026-01-01' },
      { slug: 'no-summary', title: 'No Summary', updated: '2026-01-02' },
    ]
    const xml = buildRssXml(notes, siteUrl)
    expect(xml).toContain('<description>A short summary.</description>')
    expect(xml).toContain('<description></description>')
  })

  it('emits an RFC-822 pubDate derived from updated', () => {
    const notes: TestNote[] = [{ slug: 'a', title: 'A', updated: '2026-01-05' }]
    const xml = buildRssXml(notes, siteUrl)
    expect(xml).toContain(`<pubDate>${new Date('2026-01-05').toUTCString()}</pubDate>`)
  })

  it('XML-escapes a title containing & and <', () => {
    const notes: TestNote[] = [{ slug: 'a', title: 'Rust & <Ownership>', updated: '2026-01-01' }]
    const xml = buildRssXml(notes, siteUrl)
    expect(xml).toContain('<title>Rust &amp; &lt;Ownership&gt;</title>')
    expect(xml).not.toContain('<title>Rust & <Ownership></title>')
  })

  it('XML-escapes a summary/description containing reserved characters', () => {
    const notes: TestNote[] = [
      { slug: 'a', title: 'A', summary: `Tom & "Jerry" <3 it's great`, updated: '2026-01-01' },
    ]
    const xml = buildRssXml(notes, siteUrl)
    expect(xml).toContain('<description>Tom &amp; &quot;Jerry&quot; &lt;3 it&apos;s great</description>')
  })

  it('includes channel title, link, and description', () => {
    const xml = buildRssXml([], siteUrl)
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    const channel = doc.querySelector('channel')
    expect(channel?.querySelector('title')?.textContent).toBeTruthy()
    expect(channel?.querySelector('link')?.textContent).toBe(siteUrl)
    expect(channel?.querySelector('description')?.textContent).toBeTruthy()
  })

  it('returns a channel with zero items for an empty notes array', () => {
    const xml = buildRssXml([], siteUrl)
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    expect(doc.querySelectorAll('item')).toHaveLength(0)
  })
})
