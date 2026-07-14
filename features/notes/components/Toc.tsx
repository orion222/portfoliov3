type Heading = { depth: number; text: string; id: string }

export function Toc({ headings }: { headings: Heading[] }) {
  if (!headings.length) return null

  return (
    <nav aria-label="Table of contents">
      <ul>
        {headings.map((heading) => {
          const indentClass = {
            2: 'pl-0',
            3: 'pl-4',
            4: 'pl-8',
            5: 'pl-12',
            6: 'pl-16',
          }[heading.depth] || 'pl-0'

          return (
            <li key={heading.id} className={indentClass}>
              <a href={`#${heading.id}`} className="text-sm hover:underline">
                {heading.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
