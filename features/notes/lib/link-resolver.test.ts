import { describe, it, expect } from 'vitest'
import { buildResolver } from './link-resolver'

const notes = [
  { slug: 'engineering/rust', title: 'Rust Notes', aliases: ['rustlang'] },
  { slug: 'gardening/rust', title: 'Plant Rust', aliases: [] },
  { slug: 'ml/intro', title: 'Intro to ML', aliases: [] },
]

describe('resolver', () => {
  const r = buildResolver(notes)
  it('resolves by title with alias display + heading', () => {
    expect(r.resolve('Rust Notes#setup|Rust')).toMatchObject({
      href: '/notes/engineering/rust#setup', label: 'Rust', exists: true,
    })
  })
  it('resolves by alias', () => {
    expect(r.resolve('rustlang')).toMatchObject({ href: '/notes/engineering/rust', exists: true })
  })
  it('flags ambiguous filename, shortest slug wins', () => {
    const res = r.resolve('rust')
    expect(res.exists).toBe(true)
    expect(res.ambiguous).toBe(true)
  })
  it('marks unknown target as not existing', () => {
    expect(r.resolve('nope')).toMatchObject({ exists: false })
  })
})
