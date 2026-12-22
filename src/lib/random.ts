/**
 * Repeatable randomness.
 *
 * The drawings of the site (a hand-drawn circle, the candles of a chart, the wear of a groove)
 * need irregularity, but the prerendered HTML and the browser must draw the same thing, or
 * React would find two different pages. A seeded generator gives the same sequence everywhere.
 */

/** A function that returns the next number of its sequence, from 0 (included) to 1 (excluded). */
export type Random = () => number

/** The mulberry32 generator: a few operations, and more than enough for drawings. */
export function seeded(seed: number): Random {
  let state = Math.trunc(seed)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296
  }
}
