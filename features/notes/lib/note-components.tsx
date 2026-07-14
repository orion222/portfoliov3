import { Callout } from '../components/Callout'
import { WikiLink } from '../components/WikiLink'
import { NoteImage } from '../components/NoteImage'
import { NoteVideo } from '../components/NoteVideo'
import { VideoEmbed } from '../components/VideoEmbed'

// Maps the capitalized custom hast element names emitted by the remark
// plugins (remark-wikilink, remark-callouts, remark-media) to the React
// components that render them. Passed as `MDXContent`'s `components` prop.
export const noteComponents = {
  Callout,
  WikiLink,
  NoteImage,
  NoteVideo,
  VideoEmbed,
}
