import { ImageResponse } from 'next/og'
import { projects } from '#site/content'
import { OgCard } from '@/features/shared/og/OgCard'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Project'

function findProject(slug: string) {
  return projects.find((p) => p.slug === slug)
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = findProject(slug)

  return new ImageResponse(
    <OgCard eyebrow="Project" title={project?.title ?? 'Project'} summary={project?.summary} />,
    { ...size },
  )
}
