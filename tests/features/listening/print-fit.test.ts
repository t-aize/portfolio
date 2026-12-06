/**
 * The print on the records: every name of every release has to fit where it is printed.
 *
 * These tests are the guard for the content: adding a release with a long credit must either
 * fit at a readable size or fail here, not run off a disc in the browser.
 */
import { describe, expect, test } from 'bun:test'

import { type Format, formatOf, releases } from '#/content/listening'
import {
  type AreaName,
  AREAS,
  bandNames,
  edgeNames,
  fits,
  fitScale,
  linesNeeded,
  measure,
  MIN_SCALE,
  stripNames,
  STRIPS,
} from '#/features/listening/print-fit'

/** The longest string of the shelf for one field: the worst case each area has to hold. */
function longest(pick: (release: (typeof releases)[number]) => string): string {
  return releases.map(pick).toSorted((a, b) => b.length - a.length)[0] ?? ''
}

const LONGEST_ARTIST = longest((release) => release.artist)
const LONGEST_TITLE = longest((release) => release.title)

describe('measuring', () => {
  test('capitals are monospaced, text is not', () => {
    expect(measure('AAAA', 'caps')).toBeCloseTo(measure('iiii', 'caps'))
    expect(measure('MMMM', 'text')).toBeGreaterThan(measure('mmmm', 'text'))
    expect(measure('Title', 'title')).toBeGreaterThan(measure('Title', 'text'))
  })

  test('kana and kanji count as full squares', () => {
    expect(measure('愛はいつも', 'title')).toBe(5)
  })

  test('lines break between words only', () => {
    expect(linesNeeded('one two', 'caps', 10)).toBe(1)
    expect(linesNeeded('one two three', 'caps', 6)).toBe(2)
    expect(linesNeeded('one two three', 'caps', 3.6)).toBe(3)
    expect(linesNeeded('unbreakable', 'caps', 3)).toBe(Number.POSITIVE_INFINITY)
  })
})

describe('fitting an area', () => {
  test('a short name keeps its full size', () => {
    expect(fitScale('Ako', AREAS.discArtist)).toBe(1)
    expect(fitScale('Milk Talk', AREAS.noteArtist)).toBe(1)
  })

  test('a long credit shrinks, and never below what can be read', () => {
    const scale = fitScale(LONGEST_ARTIST, AREAS.noteArtist)

    expect(LONGEST_ARTIST.length).toBeGreaterThan(40)
    expect(scale).toBeLessThan(1)
    expect(scale).toBeGreaterThanOrEqual(MIN_SCALE)
  })

  test('at the scale given, the text takes no more lines than its area has', () => {
    for (const area of Object.values(AREAS)) {
      for (const text of [LONGEST_ARTIST, LONGEST_TITLE, 'Ako']) {
        if (!fits(text, area)) continue
        const scale = fitScale(text, area)
        expect(linesNeeded(text, area.face, area.width / scale)).toBeLessThanOrEqual(area.lines)
      }
    }
  })

  test('what cannot fit is reported, and gets the smallest size', () => {
    const endless = 'An Unreasonably Long Title That No Record Ever Had Printed On Its Disc'

    expect(fits(endless, AREAS.discTitle)).toBe(false)
    expect(fitScale(endless, AREAS.discTitle)).toBe(MIN_SCALE)
  })
})

describe('the shelf', () => {
  /** Where each kind of object prints the names of its release. */
  const printed: Readonly<Record<Format, readonly (readonly [AreaName, 'title' | 'artist'])[]>> = {
    cd: [
      ['discArtist', 'artist'],
      ['discTitle', 'title'],
      ['noteTitle', 'title'],
      ['noteArtist', 'artist'],
    ],
    vinyl: [
      ['labelArtist', 'artist'],
      ['labelTitle', 'title'],
      ['cardTitle', 'title'],
      ['cardArtist', 'artist'],
    ],
  }

  test('every title and every artist fits everywhere it can be printed', () => {
    for (const release of releases) {
      for (const [area, field] of printed[formatOf(release.year)]) {
        expect([release.slug, area, fits(release[field], AREAS[area])]).toEqual([
          release.slug,
          area,
          true,
        ])
      }
    }
  })

  test('every sentence fits the note and the card, in both languages', () => {
    for (const release of releases) {
      const area = formatOf(release.year) === 'cd' ? AREAS.noteText : AREAS.cardText
      for (const text of [release.note.fr, release.note.en]) {
        expect([text, fits(text, area)]).toEqual([text, true])
      }
    }
  })

  test('the band and the edge of the case hold their names on one line', () => {
    for (const release of releases) {
      for (const names of [bandNames(release), edgeNames(release)]) {
        expect(names.scale).toBeGreaterThanOrEqual(MIN_SCALE)
        expect(names.scale).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe('a strip of paper', () => {
  test('two short names are both printed, full size', () => {
    expect(stripNames('愛はいつも', 'a子', STRIPS.band)).toEqual({ scale: 1, artist: true })
  })

  test('names a little too long shrink together', () => {
    const names = stripNames('The Bay (Edit)', 'Milk Talk and Friends', STRIPS.band)

    expect(names.artist).toBe(true)
    expect(names.scale).toBeLessThan(1)
    expect(names.scale).toBeGreaterThanOrEqual(MIN_SCALE)
  })

  test('a credit too long for the band is left out, not cut', () => {
    expect(stripNames(LONGEST_TITLE, LONGEST_ARTIST, STRIPS.band).artist).toBe(false)
  })
})
