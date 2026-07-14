import fs from 'node:fs'
import path from 'node:path'
import fg from 'fast-glob'
import matter from 'gray-matter'

type Opts = { vaultPath: string; contentDir: string; assetsDir: string; maxAssetMB: number }
const ASSET = /\.(png|jpe?g|gif|webp|avif|svg|mp4|webm|mov)$/i

export function syncNotes({ vaultPath, contentDir, assetsDir, maxAssetMB }: Opts) {
  const published: string[] = [], warnings: string[] = []
  const keep = new Set<string>()
  const srcNotes = fg.sync('notes/**/*.md', { cwd: vaultPath })
  for (const rel of srcNotes) {
    const raw = fs.readFileSync(path.join(vaultPath, rel), 'utf8')
    if (matter(raw).data.publish !== true) continue
    const relUnderNotes = rel.replace(/^notes\//, '')
    const dest = path.join(contentDir, relUnderNotes)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, raw)
    keep.add(relUnderNotes)
    published.push(relUnderNotes)
    // copy referenced assets
    for (const m of raw.matchAll(/!\[\[([^\]|#]+)/g)) {
      const file = m[1].trim()
      if (!ASSET.test(file)) continue
      const found = fg.sync(`**/${file}`, { cwd: vaultPath })[0]
      if (!found) { warnings.push(`missing asset: ${file}`); continue }
      const abs = path.join(vaultPath, found)
      const mb = fs.statSync(abs).size / 1e6
      if (mb > maxAssetMB) warnings.push(`large asset ${file}: ${mb.toFixed(1)}MB (use LFS/external host)`)
      const adest = path.join(assetsDir, file)
      fs.mkdirSync(path.dirname(adest), { recursive: true })
      fs.copyFileSync(abs, adest)
    }
  }
  // prune stale files in contentDir no longer published
  const pruned: string[] = []
  for (const rel of fg.sync('**/*.md', { cwd: contentDir })) {
    if (!keep.has(rel)) { fs.rmSync(path.join(contentDir, rel)); pruned.push(rel) }
  }
  return { published, pruned, warnings }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = syncNotes({
    vaultPath: process.env.VAULT_PATH!, contentDir: 'content/notes',
    assetsDir: 'public/assets/notes', maxAssetMB: 25,
  })
  console.log(`published ${r.published.length}, pruned ${r.pruned.length}`)
  r.warnings.forEach((w) => console.warn('⚠', w))
}
