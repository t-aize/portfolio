/**
 * Page transitions: which kind of transition a navigation is, and a guard for a router bug.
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
 * `finished`. It changes nothing else: same arguments, same return value. Remove it when the
 * router handles those promises itself.
 */
export function installViewTransitionGuard(host: ViewTransitionHost = document): void {
  const original = host.startViewTransition
  if (typeof original !== 'function' || GUARDED in original) return

  const guarded: Document['startViewTransition'] = (...parameters) => {
    const transition = original.apply(host, parameters)
    void transition.ready.catch(ignore)
    void transition.finished.catch(ignore)
    return transition
  }

  Object.defineProperty(guarded, GUARDED, { value: true })
  host.startViewTransition = guarded
}
