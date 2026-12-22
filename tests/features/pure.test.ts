/**
 * The pure functions behind what moves and what is drawn: the background, the record, the pencil
 * marks, the demonstrations. The rest of those features is DOM and GPU work, checked in the
 * browser.
 */
import { describe, expect, test } from 'bun:test'

import { releases } from '#/content/listening'
import { annotate, wordsOf } from '#/features/annotations/annotated-text'
import { placeFor, shiftFor } from '#/features/annotations/popup'
import { markPath, seedOf } from '#/features/annotations/rough'
import {
  bufferSize,
  fieldSize,
  MAX_PIXEL_RATIO,
  parseHex,
  scrollProgress,
  wander,
} from '#/features/backdrop/math'
import { FIELD_SHADER, PAPER_SHADER } from '#/features/backdrop/shader'
import {
  angleAtPivot,
  ARM_AT_REST,
  ARM_LENGTH,
  armAngle,
  armLimit,
  bandAt,
  bandRadius,
  CENTRE,
  INNER,
  needleRadius,
  OUTER,
  PIVOT,
  takesFinger,
} from '#/features/cover/geometry'
import { fingerprints, firstBreak } from '#/features/figures/fingerprint'
import { market, positionFor, trade } from '#/features/figures/market'
import { stepUnder } from '#/features/figures/order'
import { code39, widthsOf } from '#/features/listening/code39'
import { alsoOn, lengthOf, pressingOf } from '#/features/listening/shelf'
import { isThrown } from '#/features/listening/stack'
import { crashInto, loop, speedOf, throwDirection } from '#/features/paper-plane/flight'
import { swell } from '#/features/tracklist/pointer'
import { previewLeft } from '#/features/tracklist/preview'
import { turnBetween } from '#/lib/angle'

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

  test('the buffer follows the screen, and stops growing on dense ones', () => {
    expect(bufferSize(1000, 1)).toBe(1000)
    expect(bufferSize(1000, 3)).toBe(bufferSize(1000, MAX_PIXEL_RATIO))
    expect(bufferSize(0, 2)).toBe(1)
    expect(fieldSize(1440)).toBe(480)
  })

  test('without a mouse, the light walks on the page and never leaves it', () => {
    for (let seconds = 0; seconds < 120; seconds += 1) {
      const { x, y } = wander(seconds)
      expect(Math.min(x, y)).toBeGreaterThan(0)
      expect(Math.max(x, y)).toBeLessThan(1)
    }
  })

  test('the shaders draw their random numbers from integers', () => {
    // A hash of floats gives another picture on another graphics chip, broken into tiles.
    for (const shader of [FIELD_SHADER, PAPER_SHADER]) {
      expect(shader).toContain('float random(ivec2 point)')
      expect(shader).not.toMatch(/fract\(|sin\(/)
    }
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

describe('the paper plane', () => {
  const screens = [
    { run: 345, height: 844 },
    { run: 1350, height: 900 },
    { run: 1720, height: 1080 },
    { run: 3500, height: 2160 },
  ]
  /** The radius of the loop: the first number after the arc. */
  const radiusOn = (screen: (typeof screens)[number]) =>
    Number(/a(\d+\.\d)/u.exec(loop({ from: { x: 0, y: 0 }, ...screen }).path)?.[1])

  test('the loop grows with the screen, and takes a little longer', () => {
    const radii = screens.map(radiusOn)
    const durations = screens.map((screen) => loop({ from: { x: 0, y: 0 }, ...screen }).duration)
    expect(radii).toEqual(radii.toSorted((a, b) => a - b))
    expect(radii.at(-1)).toBeGreaterThan((radii[1] ?? 0) * 2)
    expect(durations).toEqual(durations.toSorted((a, b) => a - b))
    expect(durations.at(-1)).toBeLessThan(3.5)
  })

  test('the loop starts on the plane and ends out of the page', () => {
    const { path } = loop({ from: { x: 26, y: 20 }, run: 1200, height: 900 })
    expect(path).toStartWith('M26.0 20.0 ')
    expect(Number(path.split(' ').at(-2))).toBeLessThan(26 - 1200)
  })

  test('a plane that is only put down does not fly', () => {
    expect(throwDirection({ x: 120, y: -90 })).toBeUndefined()
    expect(throwDirection({ x: 300, y: -400 })).toEqual({ x: 0.6, y: -0.8 })
  })

  test('thrown, it goes straight on to the first edge its nose meets', () => {
    const sky = { left: 50, right: 1000, top: 0, bottom: 800 }
    const from = { x: 500, y: 400 }
    expect(crashInto(from, { x: -1, y: 0 }, 30, sky)).toEqual({ edge: 'left', distance: 420 })
    expect(crashInto(from, { x: 1, y: 0 }, 30, sky)).toEqual({ edge: 'right', distance: 470 })
    expect(crashInto(from, { x: 0, y: -1 }, 30, sky)).toEqual({ edge: 'top', distance: 370 })
    expect(crashInto(from, { x: 0.6, y: 0.8 }, 30, sky)).toEqual({ edge: 'bottom', distance: 470 })
  })

  test('against an edge already, it does not go backwards', () => {
    const sky = { left: 0, right: 100, top: 0, bottom: 100 }
    expect(crashInto({ x: 10, y: 50 }, { x: -1, y: 0 }, 30, sky).distance).toBe(0)
  })

  test('a harder throw is faster, within limits', () => {
    const sky = { left: 0, right: 1200, top: 0, bottom: 900 }
    expect(speedOf({ x: 400, y: 0 }, sky)).toBe(1200)
    expect(speedOf({ x: 2000, y: 0 }, sky)).toBe(2000)
    expect(speedOf({ x: 90_000, y: 0 }, sky)).toBe(3600)
  })
})

/** A parcel of 40 pixels, from its middle. */
function parcelAt(x: number, y: number) {
  return { left: x - 20, right: x + 20, top: y - 20, bottom: y + 20 }
}

describe('the order of All4sport', () => {
  const steps = [0, 100, 200].map((left) => ({ left, right: left + 100, top: 50, bottom: 150 }))

  test('it is on the step under its middle', () => {
    expect(stepUnder(steps, parcelAt(50, 100))).toBe(0)
    expect(stepUnder(steps, parcelAt(230, 60))).toBe(2)
  })

  test('a little above or below is close enough, further is nowhere', () => {
    expect(stepUnder(steps, parcelAt(150, 40))).toBe(1)
    expect(stepUnder(steps, parcelAt(150, 300))).toBeUndefined()
    expect(stepUnder([], parcelAt(150, 100))).toBeUndefined()
  })
})

describe('the record of the cover', () => {
  test('the first track is on the outside, and the middle is the label', () => {
    expect(bandAt(bandRadius(0, 6), 6)).toBe(0)
    expect(bandAt(bandRadius(5, 6), 6)).toBe(5)
    expect(bandAt(0, 6)).toBe('label')
    expect(bandAt(INNER, 6)).toBe(5)
    expect(bandAt(OUTER + 60, 6)).toBeUndefined()
  })

  test('the arm puts its needle on the track it is sent to', () => {
    for (const track of [0, 3, 5]) {
      const radius = bandRadius(track, 6)
      const angle = ((armAngle(radius) + 90) * Math.PI) / 180
      const needle = {
        x: PIVOT.x + Math.cos(angle) * ARM_LENGTH,
        y: PIVOT.y + Math.sin(angle) * ARM_LENGTH,
      }
      expect(Math.hypot(needle.x - CENTRE, needle.y - CENTRE)).toBeCloseTo(radius)
    }
  })

  test('the needle is found again from the angle of the arm', () => {
    for (const track of [0, 1, 2, 3, 4, 5]) {
      const radius = bandRadius(track, 6)
      expect(needleRadius(armAngle(radius))).toBeCloseTo(radius)
      expect(bandAt(needleRadius(armAngle(radius)), 6)).toBe(track)
    }
  })

  test('at rest the needle is off the disc, and by hand it never reaches the label', () => {
    expect(bandAt(needleRadius(ARM_AT_REST), 6)).toBeUndefined()
    expect(bandAt(needleRadius(armLimit(6)), 6)).toBe(5)
  })

  test('the hand is read around the pivot: straight down is 0, towards the disc is more', () => {
    const box = { left: 10, top: 20, width: 500, height: 500 }
    const pivot = { x: 10 + (PIVOT.x / 1000) * 500, y: 20 + (PIVOT.y / 1000) * 500 }
    expect(angleAtPivot(box, pivot.x, pivot.y + 80)).toBeCloseTo(0)
    expect(angleAtPivot(box, pivot.x - 80, pivot.y + 80)).toBeCloseTo(45)
    expect(angleAtPivot(box, pivot.x + 80, pivot.y + 80)).toBeCloseTo(-45)
  })

  test('the hand turns the disc by the shortest way', () => {
    expect(turnBetween(170, -170)).toBe(20)
    expect(turnBetween(-170, 170)).toBe(-20)
    expect(turnBetween(10, 40)).toBe(30)
  })

  test('a finger has the whole disc at once, and a cut one after a short press', () => {
    expect(takesFinger(true, 0)).toBe(true)
    expect(takesFinger(false, 40)).toBe(false)
    expect(takesFinger(false, 200)).toBe(true)
  })
})

describe('pencil marks', () => {
  test('a word always gets the same mark, and two words get two', () => {
    expect(markPath('circle', 120, 30, seedOf('Wyck'))).toBe(
      markPath('circle', 120, 30, seedOf('Wyck')),
    )
    expect(markPath('underline', 120, 30, seedOf('Rust'))).not.toBe(
      markPath('underline', 120, 30, seedOf('web')),
    )
  })

  test('a note marks the first whole word it names, and the text stays whole', () => {
    const text = 'Rustique, du Rust, puis du Rust.'
    const segments = annotate(text, [{ term: 'Rust', title: '', text: '' }])
    expect(segments.map((segment) => segment.text)).toEqual([
      'Rustique, du ',
      'Rust',
      ', puis du Rust.',
    ])
    const words = wordsOf(segments).map((word) => word.text)
    expect(words.join('')).toBe(text)
  })

  test('a bubble is centred on its word, and moves only to stay on the screen', () => {
    const above = placeFor({ left: 100, top: 500, bottom: 530, width: 40 }, 844)
    expect(above.side).toBe('above')
    expect(above.middle).toBe(120)
    expect(placeFor({ left: 350, top: 20, bottom: 50, width: 40 }, 844).side).toBe('below')

    expect(shiftFor(195, 200, 390)).toBe(0)
    // Against the left edge it goes right, against the right edge it goes left.
    expect(20 - 200 / 2 + shiftFor(20, 200, 390)).toBeGreaterThan(0)
    expect(370 + 200 / 2 + shiftFor(370, 200, 390)).toBeLessThan(390)
  })
})

describe('demonstrations', () => {
  test('the size of a position follows the risk and the stop', () => {
    expect(positionFor(100, 98, 100)).toEqual({ side: 'long', distance: 2, size: 50 })
    expect(positionFor(100, 104, 100)).toEqual({ side: 'short', distance: 4, size: 25 })
    // A stop on the price itself does not ask for an infinite position.
    expect(positionFor(100, 100, 100).size).toBe(400)
  })

  test('the market is the same on the server and in the browser', () => {
    expect(market(30, 4)).toEqual(market(30, 4))
    for (const { open, high, low, close } of market(60, 9)) {
      expect(high).toBeGreaterThanOrEqual(Math.max(open, close))
      expect(low).toBeLessThanOrEqual(Math.min(open, close))
    }
    expect(trade({ open: 1, high: 2, low: 1, close: 2 }, 3)).toEqual({
      open: 1,
      high: 3,
      low: 1,
      close: 3,
    })
  })

  test('changing a line breaks every fingerprint from there on, and none before', async () => {
    const [sealed, current] = await Promise.all([
      fingerprints(['a', 'b', 'c', 'd']),
      fingerprints(['a', 'x', 'c', 'd']),
    ])
    expect(firstBreak(sealed, sealed)).toBe(-1)
    expect(firstBreak(sealed, current)).toBe(1)
    expect(current.map((print, at) => print === sealed[at])).toEqual([true, false, false, false])
  })
})

describe('sleeves and previews', () => {
  test('a sleeve is thrown when it goes far, or fast', () => {
    const still = { x: 0, y: 0 }
    expect(isThrown({ x: 20, y: 10 }, still)).toBe(false)
    expect(isThrown({ x: -200, y: 0 }, still)).toBe(true)
    expect(isThrown({ x: 20, y: 0 }, { x: 900, y: 0 })).toBe(true)
  })

  test.each([
    ['*', 'NWNNWNWNN'],
    ['1', 'WNNWNNNNW'],
    ['A', 'WNNNNWNNW'],
    ['K', 'WNNNNNNWW'],
    ['U', 'WWNNNNNNW'],
  ])('the barcode writes %s as the Code 39 standard does', (character, pattern) => {
    const widths = widthsOf(character).map((width) => (width > 1 ? 'W' : 'N'))
    expect(widths.join('')).toBe(pattern)
  })

  test('a barcode starts and ends with a star, and never overlaps itself', () => {
    const { letters, width } = code39('MERCI')
    expect(letters.map((letter) => letter.character).join('')).toBe('*MERCI*')
    let end = 0
    for (const bar of letters.flatMap((letter) => letter.bars)) {
      expect(bar.x).toBeGreaterThanOrEqual(end)
      end = bar.x + bar.width
    }
    expect(end).toBeLessThanOrEqual(width)
    expect(() => widthsOf('é')).toThrow()
  })

  test('lengths are printed as on a record', () => {
    expect(lengthOf(279)).toBe('4:39')
    expect(lengthOf(180)).toBe('3:00')
  })

  test('Love Is Always is found again on GENE, and a record never points to itself', () => {
    const links = releases.map((release) =>
      pressingOf(release)
        .tracks.map((track) => alsoOn(track, release))
        .filter((place) => place !== undefined),
    )
    const single = releases.findIndex((release) => release.title === 'Love Is Always')
    const album = releases.findIndex((release) => release.title === 'GENE')
    expect(links[album]).toEqual([single])
    expect(links[single]).toEqual([])
  })

  test('the picture of a project changes side before it leaves the screen', () => {
    expect(previewLeft(300, 1440)).toBeGreaterThan(300)
    expect(previewLeft(1300, 1440)).toBeLessThan(1300)
  })
})
