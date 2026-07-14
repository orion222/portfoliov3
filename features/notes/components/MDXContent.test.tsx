import { it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { compile } from '@mdx-js/mdx'
import type { ReactNode } from 'react'
import { MDXContent } from './MDXContent'

it('renders compiled mdx with a custom component', async () => {
  const code = String(await compile('<Callout>hi</Callout>', { outputFormat: 'function-body' }))
  // MDXContent is an async server component — invoke it and render the returned element
  const el = await MDXContent({
    code,
    components: {
      Callout: (props: Record<string, unknown>) => <aside>{props.children as ReactNode}</aside>,
    },
  })
  render(el)
  expect(screen.getByText('hi')).toBeInTheDocument()
})
