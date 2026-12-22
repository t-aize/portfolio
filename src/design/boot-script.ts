/**
 * The one script that runs before the first paint.
 *
 * The site is prerendered, so the HTML cannot know two things about the visitor: which side of
 * the record they want (light or dark) and whether they asked their system for less motion.
 * This inline script answers both by setting attributes on `<html>` before anything is drawn:
 *
 * - `data-side="a" | "b"`: the theme. Stored choice first, system preference otherwise.
 * - `data-motion="on" | "reduced"`: every "hidden until animated" style is written under
 *   `[data-motion='on']`. Without JavaScript the attribute is absent, so nothing is ever hidden:
 *   the prerendered page is complete and readable on its own.
 * - `data-arrival`: present for the first moments of a page, while its parts come in one after
 *   the other (section 1 of `design/motion.css`). Nothing covers the page and nothing waits:
 *   the first part moves at once. Never set under reduced motion, and removed by a timer.
 *
 * It also keeps both attributes in sync when the system preference changes while the page is
 * open, and tells the React side about it through a DOM event (see `features/side-flip`).
 *
 * Why a hand-written string and not a serialised function: it is injected verbatim in `<head>`,
 * must not depend on the bundler's helpers, and is small enough to read in one glance.
 */

/** A side of the record: "a" is the light theme, "b" the dark one. */
export type Side = 'a' | 'b'

/** localStorage key of the visitor's explicit choice. Absent means "follow the system". */
export const SIDE_STORAGE_KEY = 'side'

/** Event dispatched on `document` whenever `data-side` changes. */
export const SIDE_CHANGE_EVENT = 'sidechange'

/** How long the arrival lasts: its last part has settled by then. */
export const ARRIVAL_WINDOW_MS = 2600

/**
 * Session storage key: the path of the page the visitor was reading, scrolled down, when it
 * was last hidden. Loading that page again in the same tab (a reload, or coming back to it)
 * lands in the middle of it, because the scroll position is restored, and text the visitor was
 * already reading must not come in again: the boot script leaves the arrival out.
 */
export const SCROLLED_STORAGE_KEY = 'scrolled'

/**
 * Name of the `data-` property of `<html>` that holds when the arrival started, in milliseconds
 * on the page's clock. Scripts that join the arrival late (`motion/reveal.ts`) read it to stay
 * on the beat.
 */
export const ARRIVAL_STARTED_AT = 'arrivalAt'

/**
 * One line for whoever opens the console: where the code is, and where the credits are. The
 * site says it once per page and nothing else. No quote may appear in it: it is written into
 * a quoted string of the script below.
 */
export const CONSOLE_CREDITS =
  'Tom B. The code of this site is public: https://github.com/t-aize/portfolio (credits in /humans.txt)'

/**
 * The ground of each side, mirrored from `--ground` in tokens.css (a test keeps the two
 * equal). The browser bars take it through `<meta name="theme-color">`: see `paintBars` below.
 */
export const SIDE_GROUND = { a: '#f4e0c5', b: '#221526' } as const satisfies Record<Side, string>

/** Marks the theme-color tag added by the boot script, which follows the side shown. */
export const BARS_ATTRIBUTE = 'data-side-bars'

export const bootScript = `(function () {
  var root = document.documentElement
  var dark = matchMedia('(prefers-color-scheme: dark)')
  var calm = matchMedia('(prefers-reduced-motion: reduce)')
  var ground = { a: '${SIDE_GROUND.a}', b: '${SIDE_GROUND.b}' }
  // The colour of the browser bars. A tag in the prerendered HTML could only follow the system
  // preference (with a media query); it cannot know a side chosen with the button. This one is
  // written here, once the side is known, so the bars never show day around a night page.
  // Without JavaScript there is no tag, and the browser picks its own colour.
  var bars = document.createElement('meta')
  bars.name = 'theme-color'
  bars.setAttribute('${BARS_ATTRIBUTE}', '')
  document.head.appendChild(bars)
  function paintBars() {
    bars.content = ground[root.dataset.side === 'b' ? 'b' : 'a']
  }
  function stored() {
    try {
      var value = localStorage.getItem('${SIDE_STORAGE_KEY}')
      return value === 'a' || value === 'b' ? value : null
    } catch (error) {
      return null
    }
  }
  function applySide() {
    root.dataset.side = stored() || (dark.matches ? 'b' : 'a')
    paintBars()
  }
  function applyMotion() {
    root.dataset.motion = calm.matches ? 'reduced' : 'on'
  }
  applySide()
  applyMotion()
  if (!calm.matches) {
    var midway = false
    try {
      midway = sessionStorage.getItem('${SCROLLED_STORAGE_KEY}') === location.pathname
    } catch (error) {}
    addEventListener('pagehide', function () {
      try {
        if (scrollY > 40) sessionStorage.setItem('${SCROLLED_STORAGE_KEY}', location.pathname)
        else sessionStorage.removeItem('${SCROLLED_STORAGE_KEY}')
      } catch (error) {}
    })
    if (!midway && location.hash === '') {
      root.dataset.arrival = ''
      root.dataset.${ARRIVAL_STARTED_AT} = String(Math.round(performance.now()))
      setTimeout(function () {
        delete root.dataset.arrival
        delete root.dataset.${ARRIVAL_STARTED_AT}
      }, ${ARRIVAL_WINDOW_MS})
    }
  }
  dark.addEventListener('change', function () {
    applySide()
    document.dispatchEvent(new Event('${SIDE_CHANGE_EVENT}'))
  })
  // The record flipped with the button (features/side-flip): the bars turn with it.
  document.addEventListener('${SIDE_CHANGE_EVENT}', paintBars)
  calm.addEventListener('change', applyMotion)
  try {
    console.info('${CONSOLE_CREDITS}')
  } catch (error) {}
})()`
