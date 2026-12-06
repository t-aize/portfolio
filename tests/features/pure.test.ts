/**
 * The pure functions behind the three pointer-driven features: the background, the tracklist
 * and the records. The rest of those features is DOM and GPU work, checked in the browser.
 */
import { describe, expect, test } from 'bun:test'

import { bufferSize, MAX_PIXEL_RATIO, parseHex, scrollProgress } from '#/features/backdrop/math'
import { tintFor, TINTS } from '#/features/listening/record-object'
import { standsInRow } from '#/features/listening/shelf'
import { MAX_TILT_DEG, tiltFor } from '#/features/listening/tilt'
import { swell } from '#/features/tracklist/pointer'

describe('backdrop', () => {
  test('colour tokens become shader colours', () => {
    expect(parseHex('#ffffff')).toEqual([1, 1, 1])
    expect(parseHex(' #000000 ')).toEqual([0, 0, 0])
    expect(parseHex('#FF8000')?.[1]).toBeCloseTo(128 / 255)
  })

  test('anything that is not a six-digit hex colour is refused', () => {
    expect(parseHex('red')).toBeUndefined()
    expect(parseHex('#fff')).toBeUndefined()
    expect(parseHex('')).toBeUndefined()
  })

  test('the buffer is half the CSS size, and stops growing on dense screens', () => {
    expect(bufferSize(1000, 1)).toBe(500)
    expect(bufferSize(1000, 3)).toBe(bufferSize(1000, MAX_PIXEL_RATIO))
    expect(bufferSize(0, 2)).toBe(1)
  })

  test('scroll progress runs from 0 to 1 and survives a page that does not scroll', () => {
    expect(scrollProgress(0, 3000, 1000)).toBe(0)
    expect(scrollProgress(1000, 3000, 1000)).toBe(0.5)
    expect(scrollProgress(5000, 3000, 1000)).toBe(1)
    expect(scrollProgress(0, 800, 1000)).toBe(0)
  })
})

describe('tracklist swell', () => {
  test('full weight under the cursor, none at the radius and beyond', () => {
    expect(swell(0, 150)).toBe(1)
    expect(swell(150, 150)).toBeCloseTo(0)
    expect(swell(400, 150)).toBeCloseTo(0)
  })

  test('is symmetrical and falls off smoothly', () => {
    expect(swell(-60, 150)).toBeCloseTo(swell(60, 150))
    expect(swell(75, 150)).toBeCloseTo(0.5)
    expect(swell(30, 150)).toBeGreaterThan(swell(90, 150))
  })
})

describe('record tilt', () => {
  const box = { left: 100, top: 200, width: 300, height: 300 }

  test('no tilt at the centre', () => {
    const { rx, ry } = tiltFor(250, 350, box)
    expect(rx).toBeCloseTo(0)
    expect(ry).toBeCloseTo(0)
  })

  test('the side under the pointer moves away, up to the maximum', () => {
    expect(tiltFor(400, 350, box).ry).toBeCloseTo(MAX_TILT_DEG)
    expect(tiltFor(100, 350, box).ry).toBeCloseTo(-MAX_TILT_DEG)
    expect(tiltFor(250, 200, box).rx).toBeCloseTo(MAX_TILT_DEG)
  })

  test('a pointer outside the box does not tilt further', () => {
    expect(tiltFor(9000, 350, box).ry).toBeCloseTo(MAX_TILT_DEG)
  })
})

describe('printed matter of the records', () => {
  test('each record gets an ink, and the inks come round again', () => {
    expect(tintFor(0)).toBe(TINTS[0])
    expect(tintFor(TINTS.length)).toBe(TINTS[0])
    expect(new Set(TINTS.map((_, index) => tintFor(index))).size).toBe(TINTS.length)
  })

  test('only several compact discs stand side by side', () => {
    expect(standsInRow([{ year: 2022 }, { year: 2026 }])).toBe(true)
    // A record alone has no neighbour, and a vinyl record needs the whole row to open.
    expect(standsInRow([{ year: 2022 }])).toBe(false)
    expect(standsInRow([{ year: 2022 }, { year: 1977 }])).toBe(false)
    expect(standsInRow([])).toBe(false)
  })
})
