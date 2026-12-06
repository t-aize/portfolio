/**
 * Reveals: the parts of a page come in once, the first time they are scrolled into view.
 *
 * Markup asks for it with `data-reveal="<kind>"`; this module decides when; section 3 of
 * `design/motion.css` decides how each kind moves (a heading is wiped in, text rises, rows
 * cascade, a record settles). The gesture and its timing are the same family as the arrival of
 * the cover, so the whole journey speaks one motion language.
 *
 * Why an IntersectionObserver and not a CSS scroll timeline (`animation-timeline: view()`):
 * a scroll timeline ties the progress of an animation to the scroll position. It has no
 * duration, so it cannot play "over a beat and a half"; it runs backwards when the page is
 * scrolled back; and a fast scroll plays it fast. A reveal has to play once, at the tempo of
 * the site, however the visitor got there. Scroll timelines are used where the link to the
 * scroll is the point: the words behind the sections and the line on the spine (sections 4 and
 * 3 of the stylesheet). One shared observer costs nothing while the page is still.
 *
 * Three rules keep it honest:
 * - Nothing is hidden unless a script is running. The hiding styles are keyed on
 *   `data-reveals="on"`, set here, or on `data-intro`, set by the boot script, so the
 *   prerendered HTML, crawlers and no-JavaScript visitors get the whole page as it is.
 * - What is already on screen when there is no intro never animates. Before anything is
 *   hidden, every part at or above the fold is marked as revealed, in the same task, so a page
 *   restored in the middle of its scroll shows its text at once and nothing flashes.
 * - Reduced motion: the module does nothing at all, and the page is simply there. A browser
 *   without IntersectionObserver gets every part at once.
 *
 * The first screen is a special case. When the intro plays, the parts that are on screen under
 * the sheet (on the home page: the top of the catalogue, which shows under the cover) are not
 * skipped. They join the arrival of the cover as its last beats: each one gets an entry
 * (`--at`, in beats, see section 2 of the stylesheet) after the last part of the cover. While
 * the intro is on, the stylesheet keeps unrevealed parts hidden from the first paint, so this
 * works however late the script arrives; `--late` tells the stylesheet how late that was, and
 * the entries stay on the beat.
 */
import { INTRO_STARTED_AT } from '../design/boot-script.ts'

/** How a part comes in. The stylesheet has one animation per kind. */
export type RevealKind = 'rise' | 'wipe' | 'row' | 'settle'

const PENDING = '[data-reveal]:not([data-revealed])'

/** A part comes in when its top is this far above the bottom edge of the screen. */
const ROOT_MARGIN = '0px 0px -10% 0px'

/**
 * Entry of the first part that joins the arrival, in beats: a quarter of a beat after the
 * last fact of the cover (3 beats, see features/cover). The next ones follow a quarter apart.
 */
export const ARRIVAL_ENTRY = 3.25
export const ARRIVAL_STEP = 0.25

function nothing(): void {
  // Returned when there is nothing to stop.
}

/** Whether reveals may run here: the visitor has not asked for less motion. */
export function canReveal(): boolean {
  return document.documentElement.dataset['motion'] === 'on'
}

/** Whether the arrival of the first screen is still playing (or about to). */
function arriving(): boolean {
  const { intro, introSheet } = document.documentElement.dataset
  return intro !== undefined && introSheet !== 'gone'
}

/** Milliseconds since the boot script started the intro: how late this script is. */
function lateness(): number {
  const startedAt = Number(document.documentElement.dataset[INTRO_STARTED_AT])
  return Number.isFinite(startedAt) ? Math.max(0, Math.round(performance.now() - startedAt)) : 0
}

/**
 * Handles one batch of observations. Parts that enter together are numbered in document order
 * (`--reveal-order`), which the stylesheet turns into a delay: they cascade instead of moving
 * as one block. A part that is found above the screen was scrolled past too fast to be seen
 * coming in: it is shown without ceremony, so scrolling back up never replays anything.
 */
export function onRevealEntries(
  entries: readonly IntersectionObserverEntry[],
  observer: IntersectionObserver,
): void {
  let order = 0
  for (const entry of entries) {
    const part = entry.target
    if (!(part instanceof HTMLElement)) continue

    if (entry.isIntersecting) {
      part.style.setProperty('--reveal-order', String(order))
      part.dataset['revealed'] = 'in'
      order += 1
    } else if (entry.boundingClientRect.bottom < 0) {
      part.dataset['revealed'] = 'instant'
    } else {
      continue
    }
    observer.unobserve(part)
  }
}

/**
 * Starts revealing the parts of `scope` that have not been revealed yet, and returns the
 * function that stops watching. Safe to call again after a page change: parts that were
 * already revealed are left alone.
 */
export function watchReveals(scope: ParentNode = document): () => void {
  if (!canReveal()) return nothing

  const pending = [...scope.querySelectorAll<HTMLElement>(PENDING)]
  if (typeof globalThis.IntersectionObserver !== 'function') {
    for (const part of pending) part.dataset['revealed'] = 'instant'
    return nothing
  }

  const fold = window.innerHeight
  const joining = arriving()
  const late = lateness()
  const below: HTMLElement[] = []
  let joined = 0
  for (const part of pending) {
    const box = part.getBoundingClientRect()
    if (box.top >= fold) {
      below.push(part)
    } else if (joining && box.bottom > 0) {
      part.style.setProperty('--at', String(ARRIVAL_ENTRY + joined * ARRIVAL_STEP))
      part.style.setProperty('--late', `${late}ms`)
      part.dataset['revealed'] = 'arrival'
      joined += 1
    } else {
      part.dataset['revealed'] = 'instant'
    }
  }

  // Only now may the stylesheet hide what is left: all of it is below the fold.
  document.documentElement.dataset['reveals'] = 'on'
  if (below.length === 0) return nothing

  const observer = new IntersectionObserver(onRevealEntries, { rootMargin: ROOT_MARGIN })
  for (const part of below) observer.observe(part)
  return () => {
    observer.disconnect()
  }
}
