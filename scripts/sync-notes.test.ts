import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mkdtempSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { syncNotes } from './sync-notes'

let vault: string, content: string, assets: string
beforeEach(() => {
  vault = mkdtempSync(path.join(tmpdir(), 'vault-'))
  content = mkdtempSync(path.join(tmpdir(), 'content-'))
  assets = mkdtempSync(path.join(tmpdir(), 'assets-'))
})
afterEach(() => {
  for (const dir of [vault, content, assets]) rmSync(dir, { recursive: true, force: true })
})

describe('syncNotes', () => {
  it('copies only published notes and prunes unpublished', () => {
    mkdirSync(path.join(vault, 'notes/eng'), { recursive: true })
    writeFileSync(path.join(vault, 'notes/eng/a.md'), '---\ntitle: A\npublish: true\ncreated: 2026-01-01\n---\nx')
    writeFileSync(path.join(vault, 'notes/eng/b.md'), '---\ntitle: B\npublish: false\ncreated: 2026-01-01\n---\ny')
    // stale published file already in content should be pruned when no longer published
    mkdirSync(path.join(content, 'eng'), { recursive: true })
    writeFileSync(path.join(content, 'eng/old.md'), 'stale')

    const res = syncNotes({ vaultPath: vault, contentDir: content, assetsDir: assets, maxAssetMB: 25 })
    expect(existsSync(path.join(content, 'eng/a.md'))).toBe(true)
    expect(existsSync(path.join(content, 'eng/b.md'))).toBe(false)
    expect(res.pruned).toContain('eng/old.md')
  })

  it('copies an image asset referenced via ![[pic.png]]', () => {
    mkdirSync(path.join(vault, 'notes/eng'), { recursive: true })
    mkdirSync(path.join(vault, 'assets'), { recursive: true })
    writeFileSync(path.join(vault, 'assets/pic.png'), 'PNGDATA')
    writeFileSync(
      path.join(vault, 'notes/eng/a.md'),
      '---\ntitle: A\npublish: true\ncreated: 2026-01-01\n---\n![[pic.png]]',
    )

    const res = syncNotes({ vaultPath: vault, contentDir: content, assetsDir: assets, maxAssetMB: 25 })
    expect(existsSync(path.join(assets, 'pic.png'))).toBe(true)
    expect(res.warnings).toEqual([])
  })

  it('resolves a ![[pic.png#frag]] heading-fragment reference to the base filename', () => {
    mkdirSync(path.join(vault, 'notes/eng'), { recursive: true })
    mkdirSync(path.join(vault, 'assets'), { recursive: true })
    writeFileSync(path.join(vault, 'assets/pic.png'), 'PNGDATA')
    writeFileSync(
      path.join(vault, 'notes/eng/a.md'),
      '---\ntitle: A\npublish: true\ncreated: 2026-01-01\n---\n![[pic.png#frag]]',
    )

    const res = syncNotes({ vaultPath: vault, contentDir: content, assetsDir: assets, maxAssetMB: 25 })
    expect(existsSync(path.join(assets, 'pic.png'))).toBe(true)
    expect(res.warnings).toEqual([])
  })

  it('warns on an oversized asset but still copies it', () => {
    mkdirSync(path.join(vault, 'notes/eng'), { recursive: true })
    mkdirSync(path.join(vault, 'assets'), { recursive: true })
    // 2 MB file, with maxAssetMB set to 1
    writeFileSync(path.join(vault, 'assets/big.mp4'), Buffer.alloc(2_000_000))
    writeFileSync(
      path.join(vault, 'notes/eng/a.md'),
      '---\ntitle: A\npublish: true\ncreated: 2026-01-01\n---\n![[big.mp4]]',
    )

    const res = syncNotes({ vaultPath: vault, contentDir: content, assetsDir: assets, maxAssetMB: 1 })
    expect(existsSync(path.join(assets, 'big.mp4'))).toBe(true)
    expect(res.warnings.some((w) => w.includes('large asset'))).toBe(true)
  })

  it('warns on a missing asset reference', () => {
    mkdirSync(path.join(vault, 'notes/eng'), { recursive: true })
    writeFileSync(
      path.join(vault, 'notes/eng/a.md'),
      '---\ntitle: A\npublish: true\ncreated: 2026-01-01\n---\n![[nope.png]]',
    )

    const res = syncNotes({ vaultPath: vault, contentDir: content, assetsDir: assets, maxAssetMB: 25 })
    expect(res.warnings.some((w) => w.includes('missing asset'))).toBe(true)
  })
})
