import { describe, expect, test } from 'bun:test'

import { BEAT_MS, NOTE_VALUES, noteMs } from '#/design/tempo'

import { readTokens } from '../helpers/tokens'

describe('timing', () => {
  test('durations are multiples of the beat, rounded to the millisecond', () => {
    expect(noteMs('ha')).toBe(BEAT_MS)
    expect(noteMs('kyu')).toBe(Math.round(BEAT_MS / 2))
    expect(noteMs('jo')).toBe(Math.round(BEAT_MS * 1.5))
  })

  test('the stylesheet uses the same beat as the code', async () => {
    const css = await readTokens()
    expect(css).toContain(`--beat: ${BEAT_MS}ms;`)
  })

  test('every CSS duration is the multiple declared in the code', async () => {
    const css = await readTokens()
    for (const [note, beats] of Object.entries(NOTE_VALUES)) {
      const expected = beats === 1 ? 'var(--beat)' : `calc(var(--beat) * ${beats})`
      expect(css).toContain(`--dur-${note}: ${expected};`)
    }
  })
})
