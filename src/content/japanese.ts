/**
 * Every Japanese string of the site, in one place.
 *
 * Why one file: the author is a beginner in Japanese and nobody has proofread these yet. Keeping
 * the whole vocabulary here makes a future review a five-minute job, and it is also the input of
 * `scripts/subset-fonts.ts`, which ships only the glyphs listed below (a few kilobytes instead
 * of a 1.4 MB font). The list of those glyphs is computed in `japanese-characters.ts`.
 *
 * Rules for this file:
 * - Only standard, unambiguous words. No sentence, no wordplay, nothing "translated".
 * - A word is a gloss of something already written in French or English next to it. It never
 *   carries information on its own, which is why components hide it from assistive technology.
 *   Its reading and its meaning are shown to a visitor who points at it (`components/gloss.tsx`).
 * - After any change, run `bun run fonts:subset`. A test fails if the font is out of date.
 */
import type { JapaneseTerm } from './schema'

export const japanese = {
  /** The author's first name in katakana. Used as a signature next to "Tom B.". */
  signature: { text: 'トム', reading: 'Tomu', meaning: { fr: 'Tom', en: 'Tom' } },

  /** Gloss of the catalogue (projects). */
  works: { text: '作品', reading: 'sakuhin', meaning: { fr: 'œuvres', en: 'works' } },
  /** Gloss of the liner notes (about page). */
  about: {
    text: '自己紹介',
    reading: 'jiko shōkai',
    meaning: { fr: 'se présenter', en: 'introducing oneself' },
  },
  /** Gloss of the "now" section. */
  now: {
    text: '近況',
    reading: 'kinkyō',
    meaning: { fr: 'nouvelles récentes', en: 'recent news' },
  },
  /** Gloss of the listening page. */
  music: { text: '音楽', reading: 'ongaku', meaning: { fr: 'musique', en: 'music' } },
  /** Gloss of the contact section. */
  contact: {
    text: '連絡先',
    reading: 'renrakusaki',
    meaning: { fr: 'coordonnées', en: 'contact details' },
  },
  /** Gloss of the colophon page: the page of a Japanese book that credits how it was made. */
  colophon: {
    text: '奥付',
    reading: 'okuzuke',
    meaning: { fr: 'colophon d’un livre', en: 'colophon of a book' },
  },

  /** Gloss of the technology watch, whose subject is cryptography. */
  cipher: { text: '暗号', reading: 'angō', meaning: { fr: 'chiffre, code secret', en: 'cipher' } },

  /** The two sides of a record, used as the names of the light and dark themes. */
  sideA: { text: 'A面', reading: 'ē-men', meaning: { fr: 'face A', en: 'side A' } },
  sideB: { text: 'B面', reading: 'bī-men', meaning: { fr: 'face B', en: 'side B' } },
} as const satisfies Record<string, JapaneseTerm>

export type JapaneseKey = keyof typeof japanese
