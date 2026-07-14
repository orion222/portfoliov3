import Image from 'next/image'
import Link from 'next/link'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/features/shared/ui/card'
import { Badge } from '@/features/shared/ui/badge'

// Decoupled from `#site/content`'s `Project` type — same approach as the
// notes feature's lib helpers — so this stays a presentational component
// testable with plain props.
export type ProjectCardCover = {
  src: string
  width: number
  height: number
  blurDataURL?: string
}

export type ProjectCardProps = {
  slug: string
  title: string
  summary: string
  date: string
  tags: string[]
  cover?: ProjectCardCover
}

export function ProjectCard({ slug, title, summary, date, tags, cover }: ProjectCardProps) {
  return (
    <Card className="h-full">
      {cover && (
        <Image
          src={cover.src}
          alt=""
          width={cover.width}
          height={cover.height}
          placeholder={cover.blurDataURL ? 'blur' : undefined}
          blurDataURL={cover.blurDataURL}
          className="aspect-video w-full object-cover"
          sizes="(max-width: 768px) 100vw, 400px"
        />
      )}
      <CardHeader>
        <CardTitle>
          <Link href={`/projects/${slug}`} className="hover:underline">
            {title}
          </Link>
        </CardTitle>
        <CardDescription>{date}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{summary}</p>
      </CardContent>
      {tags.length > 0 && (
        <CardFooter className="flex flex-wrap gap-2 border-t-0 bg-transparent pt-0">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              #{tag}
            </Badge>
          ))}
        </CardFooter>
      )}
    </Card>
  )
}
