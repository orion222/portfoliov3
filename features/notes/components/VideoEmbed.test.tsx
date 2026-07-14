import { it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { VideoEmbed } from './VideoEmbed'

it('renders the YouTube embed wrapper for provider="youtube"', () => {
  const { container } = render(<VideoEmbed provider="youtube" id="dQw4w9WgXcQ" />)
  expect(container.querySelector('[data-ntpc="YouTubeEmbed"]')).not.toBeNull()
})

it('renders an iframe with the vimeo URL for provider="vimeo"', () => {
  const { container } = render(<VideoEmbed provider="vimeo" id="123456" />)
  const iframe = container.querySelector('iframe')
  expect(iframe).not.toBeNull()
  expect(iframe).toHaveAttribute('src', 'https://player.vimeo.com/video/123456')
})
