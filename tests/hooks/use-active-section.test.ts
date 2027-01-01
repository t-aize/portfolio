import { describe, expect, test } from 'bun:test'

import { pickActiveSection, READING_LINE } from '#/hooks/use-active-section'

const VIEWPORT = 1000
const LINE = VIEWPORT * READING_LINE

/** Four stops laid out down the page, the last one short (like Contact). */
const sectionsAt = (offset: number) =>
  [
    { id: 'top', top: 0 },
    { id: 'catalogue', top: 900 },
    { id: 'notes', top: 2000 },
    { id: 'contact', top: 3200 },
  ].map((section) => ({ id: section.id, top: section.top - offset }))

describe('pickActiveSection', () => {
  test('is the last section whose top passed the reading line', () => {
    expect(pickActiveSection(sectionsAt(0), VIEWPORT, false)).toBe('top')
    expect(pickActiveSection(sectionsAt(900 - LINE), VIEWPORT, false)).toBe('catalogue')
    expect(pickActiveSection(sectionsAt(2100), VIEWPORT, false)).toBe('notes')
  })

  test('is undefined above the first section', () => {
    expect(pickActiveSection([{ id: 'top', top: LINE + 1 }], VIEWPORT, false)).toBeUndefined()
  })

  test('is the last section at the end of the page, even if it never reached the line', () => {
    // The contact section is still below the reading line, but the page cannot scroll further.
    const sections = sectionsAt(2600)
    expect(sections.at(-1)?.top).toBeGreaterThan(LINE)
    expect(pickActiveSection(sections, VIEWPORT, false)).toBe('notes')
    expect(pickActiveSection(sections, VIEWPORT, true)).toBe('contact')
  })

  test('is undefined when no section is in the document', () => {
    expect(pickActiveSection([], VIEWPORT, true)).toBeUndefined()
  })
})
