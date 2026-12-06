/**
 * The reveal primitive: when it runs, when it refuses to, and what it never hides.
 */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

import {
  ARRIVAL_ENTRY,
  ARRIVAL_STEP,
  canReveal,
  onRevealEntries,
  watchReveals,
} from '#/motion/reveal'

const root = document.documentElement
const RealObserver = globalThis.IntersectionObserver

/** An observer that records what it is asked to watch and never fires by itself. */
class FakeObserver {
  static last: FakeObserver | undefined
  readonly watched = new Set<Element>()
  disconnected = false

  constructor() {
    FakeObserver.last = this
  }

  observe(target: Element): void {
    this.watched.add(target)
  }

  unobserve(target: Element): void {
    this.watched.delete(target)
  }

  disconnect(): void {
    this.disconnected = true
  }
}

function fakeObserver(): IntersectionObserver {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- a test double
  return new FakeObserver() as unknown as IntersectionObserver
}

/** A part of the page whose top edge is `top` pixels from the top of the screen. */
function part(top: number): HTMLElement {
  const element = document.createElement('p')
  element.dataset['reveal'] = 'rise'
  element.getBoundingClientRect = () => new DOMRect(0, top, 100, 40)
  document.body.append(element)
  return element
}

/** What the browser reports about a part: on screen, or `bottom` pixels from the top. */
function entry(target: Element, isIntersecting: boolean, bottom = 900): IntersectionObserverEntry {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- a test double
  return {
    target,
    isIntersecting,
    boundingClientRect: new DOMRect(0, bottom - 40, 100, 40),
  } as unknown as IntersectionObserverEntry
}

beforeEach(() => {
  root.dataset['motion'] = 'on'
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- a test double
  globalThis.IntersectionObserver = FakeObserver as unknown as typeof IntersectionObserver
  FakeObserver.last = undefined
})

afterEach(() => {
  globalThis.IntersectionObserver = RealObserver
  delete root.dataset['motion']
  for (const key of ['reveals', 'intro', 'introAt', 'introSheet']) delete root.dataset[key]
  document.body.replaceChildren()
})

describe('feature detection', () => {
  test('runs when motion is welcome and the browser can observe', () => {
    expect(canReveal()).toBe(true)
  })

  test('reduced motion: nothing is watched and nothing can be hidden', () => {
    root.dataset['motion'] = 'reduced'
    const below = part(2000)

    watchReveals()

    expect(canReveal()).toBe(false)
    expect(root.dataset['reveals']).toBeUndefined()
    expect(below.dataset['revealed']).toBeUndefined()
    expect(FakeObserver.last).toBeUndefined()
  })

  test('without the boot script (no JavaScript state at all) it stays off', () => {
    delete root.dataset['motion']
    expect(canReveal()).toBe(false)
  })

  test('a browser without IntersectionObserver gets every part at once', () => {
    Reflect.deleteProperty(globalThis, 'IntersectionObserver')
    const below = part(2000)

    const stop = watchReveals()

    expect(root.dataset['reveals']).toBeUndefined()
    expect(below.dataset['revealed']).toBe('instant')
    expect(stop).not.toThrow()
  })
})

describe('watching', () => {
  test('what is on screen or above it is shown at once, the rest is watched', () => {
    const above = part(-600)
    const onScreen = part(300)
    const below = part(window.innerHeight + 400)

    watchReveals()

    expect(above.dataset['revealed']).toBe('instant')
    expect(onScreen.dataset['revealed']).toBe('instant')
    expect(below.dataset['revealed']).toBeUndefined()
    expect(FakeObserver.last?.watched.has(below)).toBe(true)
    expect(FakeObserver.last?.watched.has(onScreen)).toBe(false)
  })

  test('hiding is switched on only after the visible parts have been marked', () => {
    const onScreen = part(300)
    let markedFirst = false
    onScreen.getBoundingClientRect = () => {
      markedFirst = root.dataset['reveals'] === undefined
      return new DOMRect(0, 300, 100, 40)
    }

    watchReveals()

    expect(markedFirst).toBe(true)
    expect(root.dataset['reveals']).toBe('on')
  })

  test('a second call leaves revealed parts alone, and stopping disconnects', () => {
    const below = part(window.innerHeight + 400)
    below.dataset['revealed'] = 'in'

    const stop = watchReveals()
    expect(FakeObserver.last).toBeUndefined()
    stop()

    const other = part(window.innerHeight + 900)
    const stopAgain = watchReveals()
    const observer = FakeObserver.last
    expect(observer?.watched.has(other)).toBe(true)
    stopAgain()
    expect(observer?.disconnected).toBe(true)
  })
})

describe('the first screen, under the intro', () => {
  test('parts on screen join the arrival, after the cover, a quarter of a beat apart', () => {
    root.dataset['intro'] = 'full'
    root.dataset['introAt'] = String(Math.round(performance.now()))
    const above = part(-600)
    const first = part(500)
    const second = part(560)
    const below = part(window.innerHeight + 400)

    watchReveals()

    expect(above.dataset['revealed']).toBe('instant')
    expect(first.dataset['revealed']).toBe('arrival')
    expect(second.dataset['revealed']).toBe('arrival')
    expect(Number(first.style.getPropertyValue('--at'))).toBe(ARRIVAL_ENTRY)
    expect(Number(second.style.getPropertyValue('--at'))).toBe(ARRIVAL_ENTRY + ARRIVAL_STEP)
    expect(first.style.getPropertyValue('--late')).toMatch(/^\d+ms$/)
    expect(below.dataset['revealed']).toBeUndefined()
  })

  test('once the sheet has gone it is too late to join: the page is shown as it is', () => {
    root.dataset['intro'] = 'short'
    root.dataset['introSheet'] = 'gone'
    const onScreen = part(500)

    watchReveals()

    expect(onScreen.dataset['revealed']).toBe('instant')
  })

  test('without an intro (a page restored mid-scroll) nothing on screen animates', () => {
    const onScreen = part(500)
    watchReveals()
    expect(onScreen.dataset['revealed']).toBe('instant')
  })
})

describe('entries', () => {
  test('parts that enter together come in one after the other, once', () => {
    const first = part(900)
    const second = part(950)
    const waiting = part(3000)
    const observer = fakeObserver()

    onRevealEntries(
      [entry(first, true), entry(waiting, false, 3040), entry(second, true)],
      observer,
    )

    expect(first.dataset['revealed']).toBe('in')
    expect(first.style.getPropertyValue('--reveal-order')).toBe('0')
    expect(second.style.getPropertyValue('--reveal-order')).toBe('1')
    expect(waiting.dataset['revealed']).toBeUndefined()
  })

  test('a part scrolled past without being seen is shown without animation', () => {
    const passed = part(-500)
    onRevealEntries([entry(passed, false, -460)], fakeObserver())
    expect(passed.dataset['revealed']).toBe('instant')
  })
})
