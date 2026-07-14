const slugifySegment = (seg: string) =>
  seg.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

export function filePathToSlug(relPath: string): string {
  const withoutRoot = relPath.replace(/^notes\//, '').replace(/\.md$/, '')
  const parts = withoutRoot.split('/')
  if (parts[parts.length - 1] === 'index') parts.pop()
  return parts.map(slugifySegment).filter(Boolean).join('/')
}
