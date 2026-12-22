import { afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test'

import {
  BARS_ATTRIBUTE,
  bootScript,
  CONSOLE_CREDITS,
  SCROLLED_STORAGE_KEY,
  SIDE_CHANGE_EVENT,
  SIDE_GROUND,
  SIDE_STORAGE_KEY,
} from '#/design/boot-script'

import { declarations, readTokens } from '../helpers/tokens'

const BASE_CSS = new URL('../../src/design/base.css', import.meta.url)

const root = document.documentElement
const realMatchMedia = globalThis.matchMedia

/** A media query list that answers `matches` as told. */
function mediaQuery(matches: boolean): MediaQueryList {
  const list = realMatchMedia('all')
  Object.defineProperty(list, 'matches', { value: matches })
  return list
}

/** Makes the "system" answer media queries: dark theme and reduced motion, on or off. */
function setSystem({ dark, calm }: { dark: boolean; calm: boolean }): void {
  globalThis.matchMedia = (query: string) => mediaQuery(query.includes('dark') ? dark : calm)
}

/**
 * Runs the inline script. The test DOM does not execute `<script>` elements, so the string is
 * evaluated directly: it is this site's own code, imported a few lines above.
 */
function boot(): void {
  // eslint-disable-next-line no-new-func, @typescript-eslint/no-implied-eval
  Reflect.apply(new Function(bootScript), undefined, [])
}

/** The theme-color tags written by the boot script. */
function bars(): NodeListOf<HTMLMetaElement> {
  return document.head.querySelectorAll(`meta[name="theme-color"][${BARS_ATTRIBUTE}]`)
}

describe('boot script', () => {
  /** The line the script leaves in the console, kept out of the test output. */
  const info = spyOn(console, 'info').mockImplementation(() => undefined)

  beforeEach(() => {
    info.mockClear()
    localStorage.clear()
    sessionStorage.clear()
    for (const key of ['side', 'motion', 'arrival', 'arrivalAt']) delete root.dataset[key]
  })

  afterEach(() => {
    globalThis.matchMedia = realMatchMedia
  })

  test('leaves one line in the console, with where the code and the credits are', () => {
    setSystem({ dark: false, calm: false })
    boot()

    expect(info).toHaveBeenCalledTimes(1)
    expect(info).toHaveBeenCalledWith(CONSOLE_CREDITS)
    expect(CONSOLE_CREDITS).toContain('/humans.txt')
    // It is written into a quoted string of the script.
    expect(CONSOLE_CREDITS).not.toContain("'")
  })

  test('follows the system theme when the visitor has not chosen a side', () => {
    setSystem({ dark: true, calm: false })
    boot()
    expect(root.dataset['side']).toBe('b')
  })

  test('a stored choice wins over the system theme', () => {
    setSystem({ dark: true, calm: false })
    localStorage.setItem(SIDE_STORAGE_KEY, 'a')
    boot()
    expect(root.dataset['side']).toBe('a')
  })

  test('the page arrives, the same way on every load, and nothing is remembered', () => {
    setSystem({ dark: false, calm: false })
    boot()
    expect(root.dataset['motion']).toBe('on')
    expect(root.dataset['arrival']).toBe('')
    expect(Number(root.dataset['arrivalAt'])).toBeGreaterThanOrEqual(0)
    expect(sessionStorage).toHaveLength(0)
  })

  test('a link to a section of the page gets the page as it is', () => {
    setSystem({ dark: false, calm: false })
    location.hash = '#listening'
    boot()
    location.hash = ''
    expect(root.dataset['arrival']).toBeUndefined()
  })

  test('a page left in the middle of its scroll does not arrive again when it is reloaded', () => {
    setSystem({ dark: false, calm: false })
    sessionStorage.setItem(SCROLLED_STORAGE_KEY, location.pathname)
    boot()
    expect(root.dataset['arrival']).toBeUndefined()

    // Another page of the site was the one left scrolled: this one starts at its top.
    sessionStorage.setItem(SCROLLED_STORAGE_KEY, '/somewhere-else')
    boot()
    expect(root.dataset['arrival']).toBe('')
  })

  test('the browser bars take the paper of the side, not of the system', () => {
    document.head.innerHTML = ''

    // The system is light, but the visitor chose side B.
    setSystem({ dark: false, calm: false })
    localStorage.setItem(SIDE_STORAGE_KEY, 'b')
    boot()
    expect(bars()).toHaveLength(1)
    expect(bars()[0]?.getAttribute('media')).toBeNull()
    expect(bars()[0]?.getAttribute('content')).toBe(SIDE_GROUND.b)

    // The record is flipped with the button: the bars turn with it.
    root.dataset['side'] = 'a'
    document.dispatchEvent(new Event(SIDE_CHANGE_EVENT))
    expect(bars()[0]?.getAttribute('content')).toBe(SIDE_GROUND.a)
    document.head.innerHTML = ''
  })

  test.each([
    ['a', ':root'],
    ['b', ":root[data-side='b']"],
  ] as const)('the ground of side %s matches --ground in tokens.css', async (side, selector) => {
    const tokens = declarations(await readTokens(), selector)
    expect(tokens['--ground']).toBe(SIDE_GROUND[side])
  })

  test('the page stands on the ground, and nothing fixed gives the bars another colour', async () => {
    const css = await Bun.file(BASE_CSS).text()
    expect(css).toMatch(/\n {2}body \{\s+background-color: var\(--ground\);/u)
    // Safari paints the `background-color` of a fixed layer behind its bars, over the ground.
    const backdrop = css.slice(css.indexOf('\n.backdrop {'), css.indexOf('\n.backdrop canvas'))
    expect(backdrop).toContain('position: fixed')
    expect(backdrop).not.toMatch(/background(?:-color)?:/u)
  })

  test('reduced motion: no arrival at all', () => {
    setSystem({ dark: false, calm: true })
    boot()
    expect(root.dataset['motion']).toBe('reduced')
    expect(root.dataset['arrival']).toBeUndefined()
  })
})
