/**
 * Contrast of every text colour on every background it can meet, on both sides of the record.
 *
 * WCAG AA asks for 4.5:1 for body text. The living background moves between `--paper`,
 * `--wash-a` and `--wash-b`, and ends on `--ground`, so text colours are checked against all of them: whatever the shader
 * draws, the text above it stays readable.
 */
import { describe, expect, test } from 'bun:test'

import { declarations, readTokens } from '../helpers/tokens'

const AA = 4.5

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255)
  const [red = 0, green = 0, blue = 0] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(first: string, second: string): number {
  const [light = 0, dark = 0] = [luminance(first), luminance(second)].toSorted((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

const TEXT = ['--ink', '--ink-soft', '--accent']
const BACKGROUNDS = ['--paper', '--surface', '--wash-a', '--wash-b', '--ground']
const SIDES = [
  ['A (light)', ':root'],
  ['B (dark)', ":root[data-side='b']"],
] as const

describe.each(SIDES)('contrast on side %s', (_name, selector) => {
  test.each(TEXT.flatMap((text) => BACKGROUNDS.map((background) => [text, background] as const)))(
    '%s on %s meets AA',
    async (text, background) => {
      const tokens = declarations(await readTokens(), selector)
      expect(contrast(tokens[text] ?? '', tokens[background] ?? '')).toBeGreaterThanOrEqual(AA)
    },
  )

  test.each(['--ink', '--ink-soft', '--accent'])('%s on the spine meets AA', async (text) => {
    const tokens = declarations(await readTokens(), selector)
    expect(contrast(tokens[text] ?? '', tokens['--obi'] ?? '')).toBeGreaterThanOrEqual(AA)
  })
})
