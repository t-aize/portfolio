/**
 * Code 39, the simplest of the barcodes: letters written in bars.
 *
 * A letter is nine lines, five black and four white, of which three are wide. That is all there
 * is to know to read it, and a scanner reads the ones drawn here.
 *
 * The table is regular, so it is computed: the characters go by rows of ten, the place in the
 * row says which two black lines are wide, and the row says which white one is.
 */
const ROWS = [
  ['1234567890', 1],
  ['ABCDEFGHIJ', 2],
  ['KLMNOPQRST', 3],
  ['UVWXYZ-. *', 0],
] as const

/** The two wide black lines, for each of the ten places of a row. */
const WIDE_BARS = [
  [0, 4],
  [1, 4],
  [0, 1],
  [2, 4],
  [0, 2],
  [1, 2],
  [3, 4],
  [0, 3],
  [1, 3],
  [2, 3],
] as const

const WIDE = 3

/** The nine widths of a character, black and white in turn, starting with black. */
export function widthsOf(character: string): number[] {
  for (const [row, wideSpace] of ROWS) {
    const bars = WIDE_BARS[row.indexOf(character)]
    if (bars === undefined) continue
    return Array.from({ length: 9 }, (_, line) => {
      const rank = Math.floor(line / 2)
      const wide = line % 2 === 0 ? rank === bars[0] || rank === bars[1] : rank === wideSpace
      return wide ? WIDE : 1
    })
  }
  throw new Error(`Code 39 cannot write "${character}"`)
}

export interface Bar {
  readonly x: number
  readonly width: number
}

export interface Letter {
  readonly character: string
  readonly x: number
  readonly width: number
  readonly bars: readonly Bar[]
}

/** A word in bars. The code starts and ends with a star, which is not part of the word. */
export function code39(word: string): { readonly width: number; readonly letters: Letter[] } {
  let x = 0
  const letters = Array.from(`*${word}*`, (character) => {
    const start = x
    const bars: Bar[] = []
    for (const [line, width] of widthsOf(character).entries()) {
      if (line % 2 === 0) bars.push({ x, width })
      x += width
    }
    // One narrow white line between two letters.
    x += 1
    return { character, x: start, width: x - 1 - start, bars }
  })
  return { width: x - 1, letters }
}
