import { cn } from '@/lib/utils'

const STYLES: Record<string, string> = {
  note: 'border-blue-500/40 bg-blue-500/5',
  warning: 'border-amber-500/40 bg-amber-500/5',
  danger: 'border-red-500/40 bg-red-500/5',
}

export function Callout({
  type = 'note',
  title,
  children,
}: {
  type?: string
  title?: string
  children: React.ReactNode
}) {
  return (
    <aside className={cn('my-4 rounded-lg border-l-4 p-4', STYLES[type] ?? STYLES.note)}>
      {title && <p className="mb-1 font-semibold capitalize">{title || type}</p>}
      <div className="prose-sm">{children}</div>
    </aside>
  )
}
