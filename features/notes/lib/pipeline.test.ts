// @vitest-environment node
import { describe, it, expect, beforeAll } from 'vitest'
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

type BuiltNote = {
  slug: string
  title: string
  outboundSlugs?: string[]
}

type BuiltProject = {
  slug: string
  title: string
  summary: string
  date: string
  tags: string[]
}

type LinkIndex = {
  outbound: Record<string, string[]>
  backlinks: Record<string, { slug: string; title: string; summary?: string }[]>
  orphans: string[]
}

const root = process.cwd()

describe('velite content pipeline', () => {
  let notes: BuiltNote[]
  let linkIndex: LinkIndex
  let projects: BuiltProject[]

  beforeAll(() => {
    execSync('pnpm velite build', { cwd: root, stdio: 'inherit' })
    notes = JSON.parse(fs.readFileSync(path.join(root, '.velite/notes.json'), 'utf8'))
    linkIndex = JSON.parse(fs.readFileSync(path.join(root, '.velite/link-index.json'), 'utf8'))
    projects = JSON.parse(fs.readFileSync(path.join(root, '.velite/projects.json'), 'utf8'))
  }, 60_000)

  it('builds a note with slug engineering/rust', () => {
    const rust = notes.find((n) => n.slug === 'engineering/rust')
    expect(rust).toBeDefined()
  })

  it('computes outboundSlugs for the ownership note pointing at engineering/rust', () => {
    const ownership = notes.find((n) => n.slug === 'engineering/ownership')
    expect(ownership).toBeDefined()
    expect(ownership?.outboundSlugs).toContain('engineering/rust')
  })

  it('writes link-index.json with backlinks inverting the ownership -> rust link', () => {
    const backlinks = linkIndex.backlinks['engineering/rust'] ?? []
    expect(backlinks.some((b) => b.slug === 'engineering/ownership')).toBe(true)
  })

  it('excludes unpublished notes (publish: false) from the built notes collection', () => {
    const draft = notes.find((n) => n.slug === 'engineering/draft')
    expect(draft).toBeUndefined()
  })

  it('excludes unpublished notes from link-index.json outbound/backlinks', () => {
    expect(linkIndex.outbound['engineering/draft']).toBeUndefined()
    expect(linkIndex.backlinks['engineering/draft']).toBeUndefined()
  })

  it('builds the projects collection with the example fixture', () => {
    const example = projects.find((p) => p.slug === 'example')
    expect(example).toBeDefined()
    expect(example?.title).toBe('Example Project')
  })
})
