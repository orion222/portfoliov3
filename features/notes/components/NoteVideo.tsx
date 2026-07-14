export function NoteVideo({ src }: { src: string }) {
  return (
    <video controls preload="metadata" className="my-6 w-full rounded-lg">
      <source src={src} />
    </video>
  )
}
