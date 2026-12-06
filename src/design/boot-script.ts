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
 * - `data-intro="full" | "short"`: present while the intro plays (see `features/intro`). The
 *   first page of a visit gets the full count-in, later hard loads in the same tab a short
 *   one; `sessionStorage` remembers which. Never set under reduced motion. The intro removes
 *   the attribute when it ends; a timer here removes it anyway, so a script error can never
 *   leave the sheet over the page.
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

/** sessionStorage key set once the intro has been shown in this tab. */
export const INTRO_STORAGE_KEY = 'intro'

/** Safety net: `data-intro` never outlives this delay, whatever happens to the page's scripts. */
export const INTRO_WINDOW_MS = 9000

/**
 * Session storage key: the path of the page the visitor was reading, scrolled down, when it
 * was last hidden. Loading that page again in the same tab (a reload, or coming back to it)
 * lands in the middle of it, because the scroll position is restored, and an intro there
 * would cover text the visitor was already reading: the boot script leaves it out.
 */
export const SCROLLED_STORAGE_KEY = 'scrolled'

/**
 * Name of the `data-` property of `<html>` that holds when the intro started, in milliseconds
 * on the page's clock. Scripts that join the arrival late (`motion/reveal.ts`) read it to stay
 * on the beat.
 */
export const INTRO_STARTED_AT = 'introAt'

/**
 * One line for whoever opens the console: where the code is, and where the credits are. The
 * site says it once per page and nothing else. No quote may appear in it: it is written into
 * a quoted string of the script below.
 */
export const CONSOLE_CREDITS =
  'Tom B. The code of this site is public: https://github.com/t-aize/portfolio (credits in /humans.txt)'

export const bootScript = `(function () {
  var root = document.documentElement
  var dark = matchMedia('(prefers-color-scheme: dark)')
  var calm = matchMedia('(prefers-reduced-motion: reduce)')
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
  }
  function applyMotion() {
    root.dataset.motion = calm.matches ? 'reduced' : 'on'
  }
  applySide()
  applyMotion()
  if (!calm.matches) {
    var seen = false
    var midway = false
    try {
      seen = sessionStorage.getItem('${INTRO_STORAGE_KEY}') !== null
      sessionStorage.setItem('${INTRO_STORAGE_KEY}', '1')
      midway = sessionStorage.getItem('${SCROLLED_STORAGE_KEY}') === location.pathname
    } catch (error) {}
    addEventListener('pagehide', function () {
      try {
        if (scrollY > 40) sessionStorage.setItem('${SCROLLED_STORAGE_KEY}', location.pathname)
        else sessionStorage.removeItem('${SCROLLED_STORAGE_KEY}')
      } catch (error) {}
    })
    if (!midway && location.hash === '') {
      root.dataset.intro = seen ? 'short' : 'full'
      root.dataset.${INTRO_STARTED_AT} = String(Math.round(performance.now()))
      setTimeout(function () {
        delete root.dataset.intro
        delete root.dataset.introSheet
      }, ${INTRO_WINDOW_MS})
    }
  }
  dark.addEventListener('change', function () {
    applySide()
    document.dispatchEvent(new Event('${SIDE_CHANGE_EVENT}'))
  })
  calm.addEventListener('change', applyMotion)
  try {
    console.info('${CONSOLE_CREDITS}')
  } catch (error) {}
})()`
