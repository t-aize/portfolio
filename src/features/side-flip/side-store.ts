/**
 * The side of the record (A面 light, B面 dark) as a tiny external store.
 *
 * The truth lives on `<html data-side>`, not in React state. That attribute is written before
 * the first paint by `design/boot-script.ts`, read by the stylesheet, and must be right even
 * before React has hydrated. React only subscribes to it (`useSide`), so the two can never
 * disagree, and the prerendered HTML needs no knowledge of the visitor's theme.
 */
import { useSyncExternalStore } from 'react'

import { type Side, SIDE_CHANGE_EVENT, SIDE_STORAGE_KEY } from '#/design/boot-script'

/** The other side of the record. */
export function otherSide(side: Side): Side {
  return side === 'a' ? 'b' : 'a'
}

/** Reads the current side from the document. Anything but an explicit "b" is side A. */
export function readSide(): Side {
  return document.documentElement.dataset['side'] === 'b' ? 'b' : 'a'
}

function subscribe(onChange: () => void): () => void {
  document.addEventListener(SIDE_CHANGE_EVENT, onChange)
  return () => {
    document.removeEventListener(SIDE_CHANGE_EVENT, onChange)
  }
}

/** During prerendering there is no visitor yet: the server renders side A. */
function serverSide(): Side {
  return 'a'
}

/**
 * The current side, kept in sync with the document.
 *
 * Only use it for what CSS cannot express (an accessible label, for instance). Anything visual
 * should use the `side-b:` variant instead, which is correct from the very first paint, whereas
 * this value is "a" until hydration.
 */
export function useSide(): Side {
  return useSyncExternalStore(subscribe, readSide, serverSide)
}

/** Applies a side, remembers it as the visitor's explicit choice, and notifies subscribers. */
function commitSide(side: Side): void {
  document.documentElement.dataset['side'] = side
  try {
    localStorage.setItem(SIDE_STORAGE_KEY, side)
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). The flip still works for
    // this page view; it just will not be remembered.
  }
  document.dispatchEvent(new Event(SIDE_CHANGE_EVENT))
}

/** Where the visitor pressed, in pixels from the top left corner of the window. */
export interface PressPoint {
  readonly x: number
  readonly y: number
}

/** Tells the stylesheet where the new side opens from, and how far the last corner is. */
function openFrom(root: HTMLElement, { x, y }: PressPoint): void {
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.style.setProperty('--flip-x', `${Math.round(x)}px`)
  root.style.setProperty('--flip-y', `${Math.round(y)}px`)
  root.style.setProperty('--flip-radius', `${Math.ceil(radius)}px`)
}

/**
 * Flips the record.
 *
 * When motion is allowed and the browser supports View Transitions, the new side is revealed
 * from the point that was pressed (section 5 of `design/motion.css`): `data-flip` marks the
 * transition so the stylesheet can tell it apart from a page navigation. Otherwise the side
 * changes at once, which is the whole reduced-motion behaviour: same result, no travel.
 */
export function flipSide(from?: PressPoint): void {
  const root = document.documentElement
  const next = otherSide(readSide())
  const animated =
    root.dataset['motion'] === 'on' && typeof document.startViewTransition === 'function'

  if (!animated) {
    commitSide(next)
    return
  }

  if (from !== undefined) openFrom(root, from)
  root.dataset['flip'] = ''
  const transition = document.startViewTransition(() => {
    commitSide(next)
  })
  const endFlip = () => {
    delete root.dataset['flip']
  }
  // A skipped transition rejects `ready`; the side has changed all the same.
  void transition.ready.catch(() => {})
  void transition.finished.then(endFlip, endFlip)
}
