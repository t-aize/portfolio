/**
 * Arrow-key navigation inside a list of links.
 *
 * The tracklist behaves like the track selector of a player: once focus is in the list, the up
 * and down arrows (or `k` and `j`, for people who live in a terminal) move from one track to
 * the next, and Home and End jump to the ends. Tab still works as usual; this is an addition,
 * not a replacement, so nobody has to learn it.
 */
import type { KeyboardEvent } from 'react'

/** Where a move lands, given the focused index and the number of items. */
type Move = (current: number, length: number) => number

const next: Move = (current, length) => Math.min(current + 1, length - 1)
const previous: Move = (current) => Math.max(current - 1, 0)
const first: Move = () => 0
const last: Move = (_current, length) => length - 1

/** The keys the list answers to. Everything else is left to the browser. */
const MOVES: Readonly<Record<string, Move>> = {
  ArrowDown: next,
  j: next,
  ArrowUp: previous,
  k: previous,
  Home: first,
  End: last,
}

/**
 * Computes the index to focus after a key press.
 *
 * The list does not wrap around: pressing down on the last track stays on the last track, the
 * way a record ends. Returns `undefined` when the key is not a navigation key or the list is
 * empty, so the caller can leave the event alone.
 */
export function nextIndex(key: string, current: number, length: number): number | undefined {
  if (length === 0) return undefined
  return MOVES[key]?.(current, length)
}

/**
 * `keydown` handler for a container whose items match `itemSelector`: moves focus to the item
 * the key press asks for.
 *
 * The items are read from the DOM at each key press rather than tracked in state: the list is
 * static markup, and the DOM is the one place that always knows which link has focus.
 * Key presses with a modifier are left to the browser (Alt+ArrowUp, Ctrl+K and so on).
 */
export function moveFocusInList(
  event: KeyboardEvent<HTMLElement>,
  listSelector: string,
  itemSelector: string,
): void {
  if (event.altKey || event.ctrlKey || event.metaKey) return

  const list = event.currentTarget.closest(listSelector)
  if (list === null) return

  const items = [...list.querySelectorAll<HTMLElement>(itemSelector)]
  const current = items.findIndex((item) => item === document.activeElement)
  if (current === -1) return

  const target = nextIndex(event.key, current, items.length)
  if (target === undefined) return

  event.preventDefault()
  items[target]?.focus()
}
