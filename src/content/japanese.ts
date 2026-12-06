/**
 * Every Japanese string of the site, in one place.
 *
 * Why one file: the author is a beginner in Japanese and nobody has proofread these yet. Keeping
 * the whole vocabulary here makes a future review a five-minute job, and it is also the input of
 * `scripts/subset-fonts.ts`, which ships only the glyphs listed below (a few kilobytes instead
 * of a 1.4 MB font).
 *
 * Rules for this file:
 * - Only standard, unambiguous words. No sentence, no wordplay, nothing "translated".
 * - A word is a gloss of something already written in French or English next to it. It never
 *   carries information on its own, which is why components hide it from assistive technology.
 * - After any change, run `bun run fonts:subset`. A test fails if the font is out of date.
 */
import { listeningCharacters } from './listening.ts'
import type { JapaneseTerm } from './schema'

export const japanese = {
  /** The author's first name in katakana. Used as a signature next to "Tom B.". */
  signature: { text: 'トム', reading: 'Tomu', meaning: 'Tom (first name, katakana)' },

  /** Gloss of the catalogue (projects). */
  works: { text: '作品', reading: 'sakuhin', meaning: 'works, pieces' },
  /** Gloss of the liner notes (about page). */
  about: { text: '自己紹介', reading: 'jiko shōkai', meaning: 'self-introduction' },
  /** Gloss of the "now" section. */
  now: { text: '近況', reading: 'kinkyō', meaning: 'recent news about oneself' },
  /** Gloss of the listening page. */
  music: { text: '音楽', reading: 'ongaku', meaning: 'music' },
  /** Gloss of the contact section. */
  contact: { text: '連絡先', reading: 'renrakusaki', meaning: 'contact details' },
  /** Gloss of the colophon page: the page of a Japanese book that credits how it was made. */
  colophon: { text: '奥付', reading: 'okuzuke', meaning: 'colophon (of a book)' },

  /** Gloss of the technology watch, whose subject is cryptography. */
  cipher: { text: '暗号', reading: 'angō', meaning: 'cipher, code (cryptography)' },

  /**
   * Printed on the band of the hidden record. Part of the drawing, like the band itself: it is
   * how a Japanese pressing marks a sample copy, and it says nothing about what Tom owns.
   */
  promo: { text: '見本盤', reading: 'mihonban', meaning: 'sample copy of a record, not for sale' },

  /** The two sides of a record, used as the names of the light and dark themes. */
  sideA: { text: 'A面', reading: 'ē-men', meaning: 'side A (of a record)' },
  sideB: { text: 'B面', reading: 'bī-men', meaning: 'side B (of a record)' },
} as const satisfies Record<string, JapaneseTerm>

export type JapaneseKey = keyof typeof japanese

/**
 * Every distinct character the Japanese font must contain, sorted: the vocabulary above (Latin
 * letters of "A面" included, so the whole word is set in one typeface) and the official
 * Japanese titles and names of the records on the listening shelf. Those are proper nouns
 * copied from the releases, not words written for this site.
 */
export function japaneseCharacters(): string[] {
  const characters = new Set<string>()
  for (const term of Object.values(japanese)) {
    for (const character of term.text) characters.add(character)
  }
  for (const character of listeningCharacters()) characters.add(character)
  return [...characters].toSorted()
}
