/**
 * Page transitions: which kind of transition a navigation is, which titles travel with it, and a
 * guard for a router bug.
 *
 * The router runs every navigation inside `document.startViewTransition()`. This module decides
 * the *type* of each transition from where the visitor comes from and where they go; the CSS in
 * `design/motion.css` turns a type into a direction (`:active-view-transition-type(deeper)`).
 * Keeping the decision here, as a pure function, makes it testable without a browser.
 */
import { splitLocale } from '#/lib/locale'

/**
 * The kinds of navigation the site distinguishes.
 *
 * - `deeper`: into a project page. The new page arrives from the right.
 * - `shallower`: back towards the home page. It arrives from the left.
 * - `lateral`: between pages of the same depth. A small rise.
 * - `locale`: same page, other language. A plain cross-fade: nothing has moved, only the words.
 */
export type TransitionType = 'deeper' | 'shallower' | 'lateral' | 'locale'

/** The part of the router's location-change info this module reads. */
export interface LocationChange {
  readonly fromLocation?: { readonly pathname: string } | undefined
  readonly toLocation: { readonly pathname: string }
  readonly pathChanged: boolean
}

/** How far a locale-free path is from the home page: `/` is 0, `/catalogue/wyck` is 2. */
function depth(path: string): number {
  return path.split('/').filter(Boolean).length
}

/**
 * Chooses the transition for a navigation, or `false` for none.
 *
 * No transition when only the hash or the search changed (jumping to `#contact` must not fade
 * the whole page), nor on the first load, where there is nothing to transition from.
 */
export function resolveTransitionTypes({
  fromLocation,
  toLocation,
  pathChanged,
}: LocationChange): TransitionType[] | false {
  if (fromLocation === undefined || !pathChanged) return false

  const from = splitLocale(fromLocation.pathname)
  const to = splitLocale(toLocation.pathname)

  if (from.locale !== to.locale && from.path === to.path) return ['locale']

  const delta = depth(to.path) - depth(from.path)
  if (delta > 0) return ['deeper']
  if (delta < 0) return ['shallower']
  return ['lateral']
}

/** A title that may travel from one page to the other (`features/tracklist/track.ts`). */
const TRAVELLING = '.track-title'

/**
 * Leaves in place the titles that are off screen, and returns what puts their name back.
 *
 * A shared title flies from where it was to where it is on the next page. That reads as one
 * object moving only when both places can be seen: from the bottom of the catalogue to the top
 * of a page, it would cross the whole screen towards something nobody is looking at. So a title
 * out of sight gives up its `view-transition-name` for the length of the transition, and is
 * carried by the page like any other text.
 */
export function holdTitlesOutOfSight(root: ParentNode, screenHeight: number): () => void {
  const held = [...root.querySelectorAll<HTMLElement>(TRAVELLING)]
    .filter((title) => {
      const { top, bottom } = title.getBoundingClientRect()
      return bottom <= 0 || top >= screenHeight
    })
    .map((title) => ({ title, name: title.style.viewTransitionName }))
  for (const { title } of held) title.style.viewTransitionName = 'none'
  return () => {
    for (const { title, name } of held) title.style.viewTransitionName = name
  }
}

/** The slice of `Document` the guard touches, so tests can pass a plain object. */
interface ViewTransitionHost {
  startViewTransition?: Document['startViewTransition']
}

const GUARDED = Symbol('view-transition-guard')

/** A skipped transition is not an error: its rejection is deliberately dropped. */
function ignore(): void {}

/**
 * Stops skipped View Transitions from surfacing as unhandled promise rejections.
 *
 * Why this exists: TanStack Router (checked in the installed 1.171.0, `router-core`, then
 * `startViewTransition`) calls `document.startViewTransition(...)` and keeps only
 * `updateCallbackDone`. When a transition is skipped, which is a normal event (a second
 * navigation starts before the first one finished, or the tab is hidden), the browser rejects
 * the transition's `ready` promise with an `AbortError`. Nobody holds that promise, so the
 * rejection is reported as an error although the navigation succeeded. This is upstream issue
 * TanStack/router#7906.
 *
 * The guard wraps `startViewTransition` once and attaches a no-op handler to `ready` and
 * `finished`. It also holds the titles that nobody can see (`holdTitlesOutOfSight`), before the
 * browser looks at each of the two pages. Once the router handles those promises itself, only
 * that second part has to stay.
 */
export function installViewTransitionGuard(host: ViewTransitionHost = document): void {
  const original = host.startViewTransition
  if (typeof original !== 'function' || GUARDED in original) return

  const guarded: Document['startViewTransition'] = (request) => {
    const releases = [holdTitlesOutOfSight(document, innerHeight)]
    const update = typeof request === 'function' ? request : request?.update
    // The page has changed and scrolled, and the browser has not looked at it yet.
    const updateThenHold = async () => {
      await update?.()
      releases.push(holdTitlesOutOfSight(document, innerHeight))
    }
    const release = () => {
      for (const give of releases) give()
    }

    const transition = original.call(
      host,
      typeof request === 'object' && request !== null
        ? { ...request, update: updateThenHold }
        : updateThenHold,
    )
    void transition.ready.catch(ignore)
    void transition.finished.catch(ignore).then(release)
    return transition
  }

  Object.defineProperty(guarded, GUARDED, { value: true })
  host.startViewTransition = guarded
}
