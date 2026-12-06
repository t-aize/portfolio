/**
 * What the tracklist does under a mouse.
 *
 * Two effects, both described in section 5 of `design/motion.css`:
 * - the swell: every letter of the hovered title gets a weight from its distance to the cursor,
 *   so the word thickens where the pointer is and the bulge travels with it;
 * - the tag: a small label (year, stack, "open") that trails the cursor with inertia.
 *
 * Why plain DOM and module state instead of React state: these run on every pointer move. They
 * write one custom property per letter and one `translate`, never trigger a render, and the CSS
 * transition on each letter smooths what happens between two events. There is one tracklist on
 * the site, so one module-level state is enough.
 *
 * Everything here is an embellishment for mouse users. The information on the tag is also
 * printed in the row, and keyboard focus gets its own version of the swell from the stylesheet.
 */
import type { PointerEvent } from 'react'

import { follow } from '#/motion/follow'

/** Half-width of the swell around the cursor, in pixels. */
export const SWELL_RADIUS_PX = 150

/** The tag covers half of its distance to the cursor in this time. */
const TAG_HALF_LIFE_MS = 70

/** Where the tag sits relative to the cursor: below and to the right, clear of the arrow. */
const TAG_OFFSET = { x: 18, y: 22 } as const

/**
 * Weight of a letter from its distance to the cursor: 1 under it, 0 at `radius` and beyond,
 * along a cosine bell so that neither the peak nor the edges have a corner.
 */
export function swell(distance: number, radius: number): number {
  const reach = Math.min(Math.abs(distance) / radius, 1)
  return (1 + Math.cos(Math.PI * reach)) / 2
}

const state = {
  row: undefined as HTMLElement | undefined,
  tag: undefined as HTMLElement | undefined,
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
  frame: 0,
  previous: 0,
}

/** Returns the letters of a row to the stylesheet's care. */
function release(row: HTMLElement | undefined): void {
  if (row === undefined) return
  for (const letter of row.querySelectorAll<HTMLElement>('[data-letter]')) {
    letter.style.removeProperty('--w')
  }
}

function step(now: number): void {
  const { tag } = state
  if (tag === undefined) return

  const elapsed = Math.min(now - state.previous, 100)
  state.previous = now
  state.x = follow(state.x, state.targetX, elapsed, TAG_HALF_LIFE_MS)
  state.y = follow(state.y, state.targetY, elapsed, TAG_HALF_LIFE_MS)
  tag.style.translate = `${state.x.toFixed(1)}px ${state.y.toFixed(1)}px`
  state.frame = requestAnimationFrame(step)
}

function hideTag(): void {
  cancelAnimationFrame(state.frame)
  state.tag?.removeAttribute('data-on')
  state.tag = undefined
}

function showTag(tag: HTMLElement, row: HTMLElement): void {
  const text = tag.querySelector('[data-track-tag-text]')
  if (text !== null) text.textContent = row.dataset['tag'] ?? ''

  // A tag that appears starts at the cursor: it must not fly in from where it was last seen.
  if (state.tag === undefined) {
    state.x = state.targetX
    state.y = state.targetY
    state.previous = performance.now()
    state.frame = requestAnimationFrame(step)
  }
  state.tag = tag
  tag.setAttribute('data-on', '')
}

/** `onPointerMove` of the element that wraps the tracklist and its tag. */
export function onTracklistPointerMove(event: PointerEvent<HTMLElement>): void {
  if (event.pointerType !== 'mouse' || document.documentElement.dataset['motion'] !== 'on') return

  const row =
    event.target instanceof Element
      ? (event.target.closest<HTMLElement>('[data-track-row]') ?? undefined)
      : undefined
  if (row !== state.row) {
    release(state.row)
    state.row = row
  }
  if (row === undefined) {
    hideTag()
    return
  }

  for (const letter of row.querySelectorAll<HTMLElement>('[data-letter]')) {
    const box = letter.getBoundingClientRect()
    const weight = swell(event.clientX - (box.left + box.width / 2), SWELL_RADIUS_PX)
    letter.style.setProperty('--w', weight.toFixed(3))
  }

  state.targetX = event.clientX + TAG_OFFSET.x
  state.targetY = event.clientY + TAG_OFFSET.y
  const tag = event.currentTarget.querySelector<HTMLElement>('[data-track-tag]')
  if (tag !== null) showTag(tag, row)
}

/** `onPointerLeave` of the same element: everything goes back to rest. */
export function onTracklistPointerLeave(): void {
  release(state.row)
  state.row = undefined
  hideTag()
}
