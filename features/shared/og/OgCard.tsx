/**
 * Shared branded layout for Open Graph share images (notes + projects).
 *
 * Rendered via Satori (through `next/og`'s `ImageResponse`), which only
 * understands a constrained subset of CSS: flexbox layout, inline styles,
 * no external stylesheets, and every `<div>` with more than one child node
 * needs an explicit `display` — so this stays deliberately simple.
 */
export function OgCard({ eyebrow, title, summary }: { eyebrow: string; title: string; summary?: string }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 80,
        backgroundColor: '#0a0a0a',
        backgroundImage: 'linear-gradient(135deg, #0a0a0a 0%, #1c1c1e 100%)',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: '#a1a1aa',
        }}
      >
        {eyebrow}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 1000 }}>
        <div
          style={{
            display: 'flex',
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.15,
            color: '#f5f5f5',
          }}
        >
          {title}
        </div>
        {summary ? (
          <div
            style={{
              display: 'flex',
              marginTop: 24,
              maxWidth: 900,
              fontSize: 28,
              lineHeight: 1.4,
              color: '#a1a1aa',
            }}
          >
            {summary}
          </div>
        ) : null}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 24,
          color: '#71717a',
        }}
      >
        <div style={{ display: 'flex' }}>Orion Chen</div>
        <div
          style={{
            display: 'flex',
            width: 48,
            height: 6,
            borderRadius: 3,
            backgroundColor: '#f5f5f5',
          }}
        />
      </div>
    </div>
  )
}
