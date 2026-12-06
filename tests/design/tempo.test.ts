import { describe, expect, test } from 'bun:test'

import { beatMs, BPM, NOTE_VALUES, noteMs } from '#/design/tempo'

import { readTokens } from '../helpers/tokens'

describe('tempo', () => {
  test('one beat lasts a minute divided by the tempo', () => {
    expect(beatMs(120)).toBe(500)
    expect(beatMs(60)).toBe(1000)
  })

  test('a tempo must be a positive number', () => {
    expect(() => beatMs(0)).toThrow(RangeError)
    expect(() => beatMs(Number.NaN)).toThrow(RangeError)
  })

  test('note values are multiples of the beat, rounded to the millisecond', () => {
    expect(noteMs('ha', 120)).toBe(500)
    expect(noteMs('kyu', 120)).toBe(250)
    expect(noteMs('jo', 120)).toBe(750)
    expect(noteMs('ha')).toBe(Math.round(60_000 / BPM))
  })

  test('the stylesheet runs at the same tempo as the code', async () => {
    const css = await readTokens()
    expect(css).toContain(`--bpm: ${BPM};`)
  })

  test('every CSS duration is the note value declared in the code', async () => {
    const css = await readTokens()
    for (const [note, beats] of Object.entries(NOTE_VALUES)) {
      const expected = beats === 1 ? 'var(--beat)' : `calc(var(--beat) * ${beats})`
      expect(css).toContain(`--dur-${note}: ${expected};`)
    }
  })
})
