import { it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { NoteVideo } from './NoteVideo'

it('renders a video element with a source of the given src', () => {
  const { container } = render(<NoteVideo src="/videos/clip.mp4" />)
  const video = container.querySelector('video')
  expect(video).not.toBeNull()
  const source = video?.querySelector('source')
  expect(source).not.toBeNull()
  expect(source).toHaveAttribute('src', '/videos/clip.mp4')
})
