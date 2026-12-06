/**
 * The timing of the site.
 *
 * Every animation duration is a multiple of one base length, the beat, instead of a number
 * picked by eye. Two movements that happen together are therefore always in a simple ratio
 * (1:2, 2:3 and so on), which is what makes motion feel composed rather than busy.
 *
 * Mapping to jo-ha-kyū (序破急), the three-part pacing of Japanese traditional arts:
 *
 * | Role  | Meaning                          | Beats | Length  |
 * | ----- | -------------------------------- | ----- | ------- |
 * | ma    | the rest (間) after a big move   | 2     | 1072 ms |
 * | jo    | arrive slowly                    | 1.5   | 804 ms  |
 * | ha    | travel from one place to another | 1     | 536 ms  |
 * | kyū   | answer the visitor swiftly       | 0.5   | 268 ms  |
 * | tick  | smallest feedback                | 0.25  | 134 ms  |
 * | step  | delay between staggered items    | 0.125 | 67 ms   |
 *
 * The values that the browser actually uses are the CSS custom properties of
 * `design/tokens.css` (`--beat`, `--dur-*`). This module mirrors them for TypeScript and a test
 * keeps the two in sync, so changing the pace of the site is a one-line edit in each file.
 */

/** Length of one beat, in milliseconds: the unit of every duration. */
export const BEAT_MS = 536

/** Durations used by the motion system, as multiples of one beat. */
export const NOTE_VALUES = {
  /** 間 (ma): the rest after a large movement, and the length of the side flip. */
  ma: 2,
  /** 序 (jo): arrivals. */
  jo: 1.5,
  /** 破 (ha): travel. */
  ha: 1,
  /** 急 (kyū): responses to input. */
  kyu: 0.5,
  /** Smallest perceptible feedback. */
  tick: 0.25,
  /** Delay between two staggered items. */
  step: 0.125,
} as const

export type NoteValue = keyof typeof NOTE_VALUES

/** Length of a duration role in milliseconds, rounded to the millisecond. */
export function noteMs(note: NoteValue): number {
  return Math.round(BEAT_MS * NOTE_VALUES[note])
}
