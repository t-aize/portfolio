/**
 * Making the print fit: the size of every name printed on a record, worked out from its length.
 *
 * Why this exists: the objects are small, their printable areas are smaller (a ring on a disc,
 * a folded sheet, a band a centimetre wide), and the names come from real releases. One credit
 * with three artists ran off the edge of its disc and under the fold of its note. Type on a
 * record is set by someone who looks at the name first, so this module does the same: it
 * estimates how wide a text is, and returns the scale at which it fits its area in the number
 * of lines that area allows.
 *
 * Why an estimate and not a measure: the page is prerendered, and the print must already be at
 * its size in the HTML, before any script runs. The widths below are deliberately generous
 * (every letter counts as a wide one of its kind), so a text that fits here fits in the
 * browser. The stylesheet reads the result as `--fit` (see "Fitted print" in
 * `design/objects.css`), and clamps the number of lines as a last safety.
 *
 * All lengths are in ems of the area's own type size at scale 1.
 */
import type { Release } from '#/content/listening'

/** The three ways the objects set type: spaced capitals, text, and the heavier titles. */
export type Face = 'caps' | 'text' | 'title'

/** A printable area: how it sets type, how wide a line is, and how many lines it takes. */
export interface PrintArea {
  readonly face: Face
  readonly width: number
  readonly lines: number
}

/** Below this, print stops being small and starts being a smudge. */
export const MIN_SCALE = 0.6

/**
 * The areas, measured on the objects of `design/objects.css` (the type of an object is a
 * twenty-fifth of its side, so a 9 em line is a little over a third of a cover).
 */
export const AREAS = {
  /** Around the top of a compact disc, above the mirror band. */
  discArtist: { face: 'caps', width: 15.3, lines: 2 },
  /** Under the mirror band. One line: a second would climb onto the metal. */
  discTitle: { face: 'title', width: 12, lines: 1 },
  /** The centre label of a vinyl record, above and below the spindle hole. */
  labelArtist: { face: 'caps', width: 9.2, lines: 2 },
  labelTitle: { face: 'title', width: 8.1, lines: 2 },
  /** The folded note of a compact disc: its first panel, then the inside of the flap. */
  noteTitle: { face: 'title', width: 7.7, lines: 2 },
  noteArtist: { face: 'text', width: 9.2, lines: 2 },
  noteText: { face: 'text', width: 9.2, lines: 4 },
  /** The card of a vinyl record. */
  cardTitle: { face: 'title', width: 8.9, lines: 2 },
  cardArtist: { face: 'text', width: 10.7, lines: 2 },
  cardText: { face: 'text', width: 10.7, lines: 3 },
} as const satisfies Record<string, PrintArea>

export type AreaName = keyof typeof AREAS

/** Width of one character in ems: the widest letter of its kind, never the average. */
function widthOf(character: string, face: Face): number {
  // Spaced capitals are set in the monospace face: every character has the same advance.
  if (face === 'caps') return 0.7
  const heavier = face === 'title' ? 1.06 : 1
  if (character === ' ') return 0.26
  // Kana and kanji fill their square.
  if (character > '⹿') return 1
  if (/[A-Z&]/u.test(character)) return 0.72 * heavier
  if (/[a-z0-9]/u.test(character)) return 0.52 * heavier
  if (/[À-ÖØ-Þ]/u.test(character)) return 0.72 * heavier
  if (/[ß-öø-ÿ]/u.test(character)) return 0.52 * heavier
  return 0.34
}

/** Estimated width of `text` on one line, in ems of its own type size. */
export function measure(text: string, face: Face): number {
  let width = 0
  for (const character of text) width += widthOf(character, face)
  return width
}

/**
 * How many lines `text` takes in a column `width` ems wide, breaking between words only.
 * A single word wider than the column cannot be set at all: the answer is then infinite.
 */
export function linesNeeded(text: string, face: Face, width: number): number {
  const space = widthOf(' ', face)
  let lines = 1
  let used = 0
  for (const word of text.split(' ')) {
    const length = measure(word, face)
    if (length > width) return Number.POSITIVE_INFINITY
    if (used > 0 && used + space + length > width) {
      lines += 1
      used = length
    } else {
      used += (used > 0 ? space : 0) + length
    }
  }
  return lines
}

/**
 * The largest scale, from 1 down, at which `text` fits `area`. Steps of a twentieth: finer
 * would not be seen. Returns `MIN_SCALE` when nothing fits: the stylesheet then cuts the text
 * cleanly, and a test fails so the content is fixed instead (see `tests/features`).
 */
export function fitScale(text: string, area: PrintArea): number {
  for (let step = 20; step >= MIN_SCALE * 20; step -= 1) {
    const scale = step / 20
    if (linesNeeded(text, area.face, area.width / scale) <= area.lines) return scale
  }
  return MIN_SCALE
}

/** Whether `text` fits `area` at a size that can still be read. */
export function fits(text: string, area: PrintArea): boolean {
  return linesNeeded(text, area.face, area.width / MIN_SCALE) <= area.lines
}

/** What a strip of paper names: always the title, and the artist when there is room. */
export interface StripNames {
  /** One scale for everything on the strip, so the two names keep their proportion. */
  readonly scale: number
  readonly artist: boolean
}

/** A strip set in one vertical line: the band of a case, or its edge. */
export interface Strip {
  /** Face and relative size of the title and of the artist. */
  readonly title: { readonly face: Face; readonly size: number }
  readonly artist: { readonly face: Face; readonly size: number }
  /** Length left for the two names, and the space kept between them, in ems. */
  readonly length: number
  readonly gap: number
}

export const STRIPS = {
  /** The paper band: 25 ems tall, less its mark, its year and the spaces between. */
  band: {
    title: { face: 'title', size: 1.3 },
    artist: { face: 'text', size: 1 },
    length: 13,
    gap: 0.9,
  },
  /** The edge of the case, in small capitals. */
  edge: {
    title: { face: 'caps', size: 0.66 },
    artist: { face: 'caps', size: 0.66 },
    length: 20.5,
    gap: 1.5,
  },
} as const satisfies Record<string, Strip>

/**
 * How to set a title and an artist on one line of a strip. Both shrink together while they
 * stay readable. When they cannot, the strip names the record only: the full credit is on the
 * disc, on the note and in the text beside the object, and a name cut short would be worse
 * than a name left out.
 */
export function stripNames(title: string, artist: string, strip: Strip): StripNames {
  const titleLength = measure(title, strip.title.face) * strip.title.size
  const artistLength = measure(artist, strip.artist.face) * strip.artist.size
  const both = strip.length / (titleLength + strip.gap + artistLength)
  if (both >= MIN_SCALE) return { scale: Math.min(1, both), artist: true }
  return { scale: Math.min(1, (strip.length + strip.gap) / titleLength), artist: false }
}

/** The names as the band prints them: in Japanese when that is how they were published. */
export function bandNames(release: Release): StripNames {
  return stripNames(
    release.originalTitle ?? release.title,
    release.originalArtist ?? release.artist,
    STRIPS.band,
  )
}

/** The names on the edge of the case, always in Latin capitals. */
export function edgeNames(release: Release): StripNames {
  return stripNames(release.title, release.artist, STRIPS.edge)
}
