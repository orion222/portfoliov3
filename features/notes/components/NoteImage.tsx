import Image from 'next/image'

export function NoteImage({ src, alt = '' }: { src: string; alt?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={1200}
      height={800}
      className="my-6 h-auto w-full rounded-lg"
      sizes="(max-width:768px) 100vw, 768px"
    />
  )
}
