// Builds the RSS 2.0 feed served at `/feed.xml` (see `app/feed.xml/route.ts`).
//
// Kept generic and decoupled from `#site/content`'s `Note` type — same
// approach as `features/notes/lib/recent.ts` and `tags.ts` — so it stays a
// pure, trivially testable function; callers just need objects with `slug`,
// `title`, `updated` (sort key + pubDate), and an optional `summary`.
import { sortByUpdated, type Recent } from './recent'

export type Feedable = Recent & {
  title: string
  summary?: string
}

const CHANNEL_TITLE = 'Orion Chen — Notes'
const CHANNEL_DESCRIPTION = "Recently updated notes from Orion Chen's digital garden."

// Escapes the five characters that are reserved in XML content/attributes.
// Note titles/summaries are free-form author content (can contain `&`, `<`,
// etc.), so every string interpolated into the feed must go through this or
// the output can become malformed/unparsable XML.
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildItem<T extends Feedable>(note: T, siteUrl: string): string {
  const link = `${siteUrl}/notes/${note.slug}`
  // RFC-822 date format, as required by the RSS 2.0 spec for `pubDate`.
  const pubDate = new Date(note.updated).toUTCString()

  return [
    '<item>',
    `<title>${escapeXml(note.title)}</title>`,
    `<link>${escapeXml(link)}</link>`,
    `<guid>${escapeXml(link)}</guid>`,
    `<description>${escapeXml(note.summary ?? '')}</description>`,
    `<pubDate>${pubDate}</pubDate>`,
    '</item>',
  ].join('')
}

export function buildRssXml<T extends Feedable>(notes: T[], siteUrl: string): string {
  const items = sortByUpdated(notes)
    .map((note) => buildItem(note, siteUrl))
    .join('')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0"><channel>',
    `<title>${escapeXml(CHANNEL_TITLE)}</title>`,
    `<link>${escapeXml(siteUrl)}</link>`,
    `<description>${escapeXml(CHANNEL_DESCRIPTION)}</description>`,
    items,
    '</channel></rss>',
  ].join('')
}
