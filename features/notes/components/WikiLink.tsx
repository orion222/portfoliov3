import Link from 'next/link'

export function WikiLink({
  href,
  exists,
  children,
}: {
  href: string
  exists: boolean
  children: React.ReactNode
}) {
  if (!exists) {
    return <span className="text-muted-foreground underline decoration-dotted">{children}</span>
  }
  return (
    <Link href={href} className="text-primary underline underline-offset-2">
      {children}
    </Link>
  )
}
