/**
 * The technology watch as data: the rule of the page is that every fact names a dated source.
 * These checks are what keeps that rule true after the next update.
 */
import { describe, expect, test } from 'bun:test'

import {
  deadlines,
  figures,
  findings,
  sourceNumber,
  sources,
  standards,
  takeaways,
  timeline,
  updated,
} from '#/content/tech-watch'

/** Everything on the page that states a fact. */
const facts = [...standards, ...timeline, ...deadlines, ...figures, ...findings, ...takeaways]

const DATE = /^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?$/u

describe('sources', () => {
  test('each one has a publisher, a well-formed date and a secure URL', () => {
    for (const source of sources) {
      expect(source.publisher).not.toBe('')
      expect(source.title).not.toBe('')
      expect(source.date).toMatch(DATE)
      expect(source.url).toStartWith('https://')
    }
  })

  test('no two share an id or a URL', () => {
    expect(new Set(sources.map((source) => source.id)).size).toBe(sources.length)
    expect(new Set(sources.map((source) => source.url)).size).toBe(sources.length)
  })

  test('none is dated after the last revision of the page', () => {
    for (const source of sources) expect(source.date <= updated).toBe(true)
  })

  test('each one is used by at least one fact', () => {
    const used = new Set(facts.flatMap((fact) => fact.sources))
    expect(sources.filter((source) => !used.has(source.id))).toEqual([])
  })

  test('a source is numbered from its place in the list', () => {
    expect(sourceNumber(sources[0]?.id ?? '')).toBe(1)
    expect(sourceNumber(sources.at(-1)?.id ?? '')).toBe(sources.length)
    expect(sourceNumber('nope')).toBe(0)
  })
})

describe('facts', () => {
  test('every fact names at least one source, and only sources that exist', () => {
    for (const fact of facts) {
      expect(fact.sources.length).toBeGreaterThan(0)
      for (const id of fact.sources) expect(sourceNumber(id)).toBeGreaterThan(0)
    }
  })

  test('the timeline and the deadlines are in order, and dated', () => {
    for (const list of [timeline, deadlines]) {
      const dates = list.map((event) => event.date)
      for (const date of dates) expect(date).toMatch(DATE)
      expect(dates).toEqual(dates.toSorted())
    }
  })

  test('the timeline holds the past, the deadlines what is still ahead or due this year', () => {
    for (const event of timeline) expect(event.date <= updated).toBe(true)
    for (const event of deadlines) expect(event.date >= updated.slice(0, 4)).toBe(true)
  })

  test('the page was revised recently enough to say "end of 2026"', () => {
    expect(updated).toMatch(DATE)
    expect(updated >= '2026-12').toBe(true)
  })
})
