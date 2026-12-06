/**
 * What the copy may not say.
 *
 * The records of the Listening section are a way of drawing music. Tom listens to these
 * tracks: he does not own the discs, has no collection and no turntable. A sentence that says
 * otherwise would be false, however well it fits the look of the site, so the words that
 * would say it are refused here.
 *
 * Record vocabulary stays welcome where it describes the site itself ("turn the record
 * over" is the name of a button), which is why this list is about owning and handling, not
 * about the word "record".
 */
import { describe, expect, test } from 'bun:test'

import { colophon } from '#/content/colophon'
import { en } from '#/content/i18n/en'
import { fr } from '#/content/i18n/fr'
import { releases } from '#/content/listening'
import { about, now } from '#/content/profile'

/** Every string of a nested value. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value !== 'object' || value === null) return []
  return Object.values(value).flatMap(strings)
}

const OWNING: readonly RegExp[] = [
  /\b(?:mes|ma) (?:disques?|vinyles?|collection|platine|étagère)\b/iu,
  /\bje (?:mets|pose|sors|range|possède|collectionne)\b/iu,
  /\bj’(?:écoute des disques|achète)\b/iu,
  /\bmy (?:records?|vinyls?|collection|turntable|shelf)\b/iu,
  /\bI (?:put on|own|collect|buy|play records)\b/iu,
  /\bput on to\b/iu,
]

describe('the voice of the copy', () => {
  const copy = strings([fr, en, about, now, releases.map((release) => release.note)])

  test('nothing says that Tom owns or handles physical records', () => {
    for (const text of copy) {
      for (const pattern of OWNING) expect([text, pattern.test(text)]).toEqual([text, false])
    }
  })

  test('the colophon says plainly that the records are only a look', () => {
    expect(colophon.fr.records.paragraphs[0]).toContain('je n’ai pas ces disques')
    expect(colophon.en.records.paragraphs[0]).toContain('I do not own these records')
  })

  test('the notes on the releases talk about listening', () => {
    expect(releases[0]?.note.fr).toContain('écoute')
    expect(releases[0]?.note.en).toContain('listen')
  })
})
