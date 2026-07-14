import type { Metadata } from 'next'

export function generateMetadata(): Metadata {
  return {
    title: 'About',
    description: 'Learn more about me and what I do.',
  }
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-8 font-heading text-4xl font-semibold">About</h1>

      {/* Bio Section */}
      <section className="mb-12">
        <p className="mb-4 text-lg leading-relaxed text-foreground/80">
          Hi, I&apos;m [Your name]. I&apos;m a designer and developer passionate about creating beautiful,
          functional digital experiences. With a background in [your background], I bring a
          comprehensive perspective to every project I work on.
        </p>
        <p className="text-lg leading-relaxed text-foreground/80">
          This portfolio showcases some of the projects I&apos;ve built and shipped, alongside notes
          on the things I&apos;m learning. I believe in thoughtful design, clean code, and shipping
          work that matters.
        </p>
      </section>

      {/* What I Do Section */}
      <section className="mb-12">
        <h2 className="mb-4 font-heading text-2xl font-semibold">What I do</h2>
        <ul className="space-y-3 text-foreground/80">
          <li className="flex gap-3">
            <span className="text-primary">→</span>
            <span>
              <strong>Product Design & Development:</strong> I design and build digital products
              from concept to launch, with a focus on user experience and technical excellence.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary">→</span>
            <span>
              <strong>Frontend Architecture:</strong> I specialize in modern web technologies,
              building scalable and maintainable interfaces with React, Next.js, and TypeScript.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary">→</span>
            <span>
              <strong>Design Systems:</strong> I create cohesive design systems and component
              libraries that scale across teams and products.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary">→</span>
            <span>
              <strong>Learning & Teaching:</strong> I document my learning journey and enjoy
              sharing knowledge through writing and collaboration.
            </span>
          </li>
        </ul>
      </section>

      {/* Links Section */}
      <section>
        <h2 className="mb-4 font-heading text-2xl font-semibold">Links</h2>
        <div className="space-y-2">
          <p>
            <a
              href="https://github.com/[your-github]"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </p>
          <p>
            <a
              href="https://twitter.com/[your-twitter]"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Twitter
            </a>
          </p>
          <p>
            <a
              href="https://linkedin.com/in/[your-linkedin]"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </p>
          <p>
            <a
              href="mailto:[your-email@example.com]"
              className="text-primary hover:underline"
            >
              Email
            </a>
          </p>
        </div>
      </section>
    </div>
  )
}
