/**
 * A Japanese word from the site's vocabulary.
 *
 * Every Japanese string on the site goes through this component, which guarantees three things:
 *
 * - `lang="ja"`: the browser selects Japanese glyph forms (the same code points are drawn
 *   differently in Chinese) and the right typeface (see `:lang(ja)` in `design/base.css`).
 * - The word comes from `content/japanese.ts`, by key. A string typed directly in a component
 *   would escape both the review list and the font subset.
 * - `aria-hidden`: on this site Japanese is always a gloss of a word written right next to it
 *   in French or English. Read aloud by a French or English voice it would be noise, and it
 *   adds no information, so assistive technology skips it.
 */
import { japanese, type JapaneseKey } from '#/content/japanese'

interface JaProps {
  /** Key of the word in `content/japanese.ts`. */
  readonly term: JapaneseKey
  readonly className?: string | undefined
}

export function Ja({ term, className }: JaProps) {
  return (
    <span lang="ja" aria-hidden="true" className={className}>
      {japanese[term].text}
    </span>
  )
}
