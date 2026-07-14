import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { compile } from '@mdx-js/mdx'
import remarkFlexibleMarkers from 'remark-flexible-markers'
import { MDXContent } from '../components/MDXContent'
import { noteComponents } from './note-components'
import { remarkWikilink } from '../plugins/remark-wikilink'
import { remarkCallouts } from '../plugins/remark-callouts'
import { remarkMedia } from '../plugins/remark-media'
import { buildResolver } from './link-resolver'

describe('noteComponents', () => {
  it('exposes all five custom element components', () => {
    expect(Object.keys(noteComponents).sort()).toEqual(
      ['Callout', 'NoteImage', 'NoteVideo', 'VideoEmbed', 'WikiLink'].sort(),
    )
  })

  it('renders a wikilink, a callout, and a highlight through the real note pipeline', async () => {
    const resolver = buildResolver([{ slug: 'x/something', title: 'Something', aliases: [] }])

    const source = [
      'See [[Something]] and ==highlighted== text.',
      '',
      '> [!note] Hi',
      '> body',
    ].join('\n')

    // Same remark pipeline the app runs (velite.config.ts `mdx.remarkPlugins`),
    // compiled to a function-body via @mdx-js/mdx, then rendered through
    // MDXContent + noteComponents — the same seam the app uses at runtime.
    const code = String(
      await compile(source, {
        outputFormat: 'function-body',
        remarkPlugins: [remarkMedia, [remarkWikilink, { resolver }], remarkCallouts, remarkFlexibleMarkers],
      }),
    )

    const el = await MDXContent({ code, components: noteComponents })
    render(el)

    // WikiLink: resolves to an existing note, so it renders as a link with the note title.
    const link = screen.getByRole('link', { name: 'Something' })
    expect(link).toHaveAttribute('href', '/notes/x/something')

    // Callout: title "Hi" and body "body" both render.
    expect(screen.getByText('Hi')).toBeInTheDocument()
    expect(screen.getByText('body')).toBeInTheDocument()

    // ==highlighted== becomes a <mark> element via remark-flexible-markers.
    const mark = screen.getByText('highlighted')
    expect(mark.tagName).toBe('MARK')
  })
})
