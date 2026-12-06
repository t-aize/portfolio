/**
 * The tempo of the site.
 *
 * Why a tempo: the site borrows its structure from a record, so it borrows its sense of time
 * from music too. Every animation duration is a note value of one tempo instead of a number
 * picked by eye. Two movements that happen together are therefore always in a simple ratio
 * (1:2, 2:3 and so on), which is what makes motion feel composed rather than busy.
 *
 * Mapping to jo-ha-kyū (序破急), the three-part pacing of Japanese traditional arts:
 *
 * | Role  | Meaning                         | Note value        | At 112 BPM |
 * | ----- | ------------------------------- | ----------------- | ---------- |
 * | jo    | arrive slowly                   | dotted quarter    | 804 ms     |
 * | ha    | travel from one place to another | quarter (1 beat)  | 536 ms     |
 * | kyū   | answer the visitor swiftly      | eighth            | 268 ms     |
 * | tick  | smallest feedback               | sixteenth         | 134 ms     |
 * | step  | delay between staggered items   | thirty-second     | 67 ms      |
 * | ma    | the rest (間) after a big move  | half (2 beats)    | 1071 ms    |
 *
 * The values that the browser actually uses are the CSS custom properties of
 * `design/tokens.css` (`--bpm`, `--beat`, `--dur-*`), computed with `calc()` from `--bpm`.
 * This module mirrors them for TypeScript (the colophon prints them) and a test keeps the two
 * in sync, so changing the tempo is a one-line edit in each file.
 */

/**
 * Beats per minute.
 *
 * UNVERIFIED: the intent is the tempo of "The Bay (Edit)" by Milk Talk. No public source
 * (SongBPM, Tunebat) lists that track at the time of writing. 112 is a plausible value: the
 * duo's other tracks listed on SongBPM sit between 110 and 125 BPM.
 *
 * TODO(tom): measure the song (tap tempo) and update this constant and `--bpm` in tokens.css.
 */
export const BPM = 112

/** Whether {@link BPM} was checked against a source. Shown nowhere; kept honest for readers. */
export const BPM_VERIFIED = false

/** Note values used by the motion system, as multiples of one beat (a quarter note). */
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

/** Length of one beat in milliseconds at a given tempo. */
export function beatMs(bpm: number = BPM): number {
  if (!Number.isFinite(bpm) || bpm <= 0) {
    throw new RangeError(`A tempo must be a positive number of beats per minute, got ${bpm}.`)
  }
  return 60_000 / bpm
}

/** Length of a note value in milliseconds at a given tempo, rounded to the millisecond. */
export function noteMs(note: NoteValue, bpm: number = BPM): number {
  return Math.round(beatMs(bpm) * NOTE_VALUES[note])
}
