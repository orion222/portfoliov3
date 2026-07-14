import { describe, it, expect } from 'vitest'
import { filePathToSlug } from './slug'

describe('filePathToSlug', () => {
  it('maps nested path to slug', () => {
    expect(filePathToSlug('notes/engineering/Rust Notes.md')).toBe('engineering/rust-notes')
  })
  it('lowercases and hyphenates', () => {
    expect(filePathToSlug('notes/My First Post.md')).toBe('my-first-post')
  })
  it('maps folder index to folder root', () => {
    expect(filePathToSlug('notes/engineering/index.md')).toBe('engineering')
  })
  it('maps root index to empty string', () => {
    expect(filePathToSlug('notes/index.md')).toBe('')
  })
})
