/**
 * The characters the Japanese font must contain.
 *
 * Kept apart from `japanese.ts` for one reason: that file is read by the frame of every page
 * (the signature, the glosses), and this list also needs the titles of the Listening section.
 * In one module, the whole shelf would be downloaded with the first page of every visit. Only
 * the colophon (which prints the count), the subset script and the tests need the list.
 *
 * Imported by `scripts/subset-fonts.ts`, hence the relative paths with an extension.
 */
import { isJapanese } from '../lib/japanese-text.ts'
import covers from './covers-manifest.json' with { type: 'json' }
import { japanese } from './japanese.ts'
import { listeningCharacters } from './listening.ts'

/**
 * Every distinct character the Japanese font must contain, sorted: the vocabulary above (Latin
 * letters of "A面" included, so the whole word is set in one typeface) and the official
 * Japanese titles, names and tracks of the records of the Listening section. Those are proper nouns
 * copied from the releases, not words written for this site.
 */
export function japaneseCharacters(): string[] {
  const characters = new Set<string>()
  for (const term of Object.values(japanese)) {
    for (const character of term.text) characters.add(character)
  }
  for (const character of listeningCharacters()) characters.add(character)
  for (const { tracks } of Object.values(covers)) {
    for (const { name } of tracks) {
      for (const character of name) if (isJapanese(character)) characters.add(character)
    }
  }
  return [...characters].toSorted()
}
