import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { projects } from '#site/content'
import { MDXContent } from '@/features/notes/components/MDXContent'
import { Badge } from '@/features/shared/ui/badge'

function findProject(slug: string) {
  return projects.find((p) => p.slug === slug)
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = findProject(slug)
  if (!project) return {}
  return { title: project.title, description: project.summary }
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = findProject(slug)
  if (!project) notFound()

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <article className="prose">
        <h1>{project.title}</h1>
        <p className="text-sm text-muted-foreground">{project.date}</p>
        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 not-prose">
            {project.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                #{tag}
              </Badge>
            ))}
          </div>
        )}
        {project.cover && (
          <Image
            src={project.cover.src}
            alt=""
            width={project.cover.width}
            height={project.cover.height}
            placeholder={project.cover.blurDataURL ? 'blur' : undefined}
            blurDataURL={project.cover.blurDataURL}
            className="my-6 h-auto w-full rounded-lg"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        )}
        {/* Case studies use standard MDX for now; an empty components map is
            fine — a future task can add bespoke project components. */}
        <MDXContent code={project.content} components={{}} />
      </article>
    </div>
  )
}
