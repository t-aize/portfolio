/**
 * Dates of the content: written out by hand so the prerendered page and the browser agree.
 */
import { describe, expect, test } from 'bun:test'

import { formatDate } from '#/lib/dates'

describe('formatDate', () => {
  test('a day is written in full, in the order of each language', () => {
    expect(formatDate('2026-12-03', 'fr')).toBe('3 décembre 2026')
    expect(formatDate('2026-12-03', 'en')).toBe('3 December 2026')
  })

  test('French writes the first of the month "1er"', () => {
    expect(formatDate('2027-01-01', 'fr')).toBe('1er janvier 2027')
    expect(formatDate('2027-01-01', 'en')).toBe('1 January 2027')
  })

  test('a date is only as precise as its source', () => {
    expect(formatDate('2022-09', 'fr')).toBe('septembre 2022')
    expect(formatDate('2030', 'en')).toBe('2030')
  })

  test('what is not a date is shown as written, not hidden', () => {
    expect(formatDate('2026-13-01', 'fr')).toBe('2026-13-01')
    expect(formatDate('soon', 'en')).toBe('soon')
  })
})
