import { YouTubeEmbed } from '@next/third-parties/google'

export function VideoEmbed({ provider, id }: { provider: 'youtube' | 'vimeo'; id: string }) {
  if (provider === 'youtube') {
    return (
      <div className="my-6">
        <YouTubeEmbed videoid={id} />
      </div>
    )
  }
  return (
    <div className="my-6 aspect-video">
      <iframe
        className="h-full w-full rounded-lg"
        src={`https://player.vimeo.com/video/${id}`}
        allowFullScreen
      />
    </div>
  )
}
