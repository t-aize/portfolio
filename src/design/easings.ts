/**
 * The three easing curves of the site, named after jo-ha-kyū (序破急).
 *
 * Why only three: a curve is a tone of voice. A calm person does not have twelve. Each curve
 * is paired with one duration role of `design/tempo.ts`, so "what kind of movement is this?"
 * has exactly one answer:
 *
 * - `jo` (序, opening): something arrives. It decelerates for a long time and settles.
 * - `ha` (破, development): something travels between two places. Symmetric, unhurried.
 * - `kyu` (急, swift ending): the site answers the visitor. It starts at once and stops clean.
 *
 * No curve overshoots: nothing on this site bounces.
 *
 * The browser reads the CSS versions (`--ease-jo`, `--ease-ha`, `--ease-kyu` in
 * `design/tokens.css`); a test checks that both files hold the same numbers.
 */

/** Control points of a CSS `cubic-bezier()`. */
export type CubicBezier = readonly [x1: number, y1: number, x2: number, y2: number]

export const EASINGS = {
  jo: [0.16, 1, 0.3, 1],
  ha: [0.65, 0, 0.35, 1],
  kyu: [0.3, 0, 0, 1],
} as const satisfies Record<string, CubicBezier>

export type EasingName = keyof typeof EASINGS

/** Serialises a curve the way CSS writes it. */
export function toCss(curve: CubicBezier): string {
  return `cubic-bezier(${curve.join(', ')})`
}
