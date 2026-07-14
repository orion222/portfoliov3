import * as runtime from 'react/jsx-runtime'
import { run } from '@mdx-js/mdx'
import type { ComponentType } from 'react'

export async function MDXContent({ code, components }: { code: string; components: Record<string, ComponentType<any>> }) {
  const { default: Content } = await run(code, { ...runtime, baseUrl: import.meta.url })
  return <Content components={components} />
}
