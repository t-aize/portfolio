/**
 * The swell: what a title does under a mouse (section 3 of `design/motion.css`).
 *
 * Every letter of the hovered title gets a weight from its distance to the cursor, so the word
 * thickens where the pointer is and the bulge travels with it.
 *
 * Why plain DOM and module state instead of React state: this runs on every pointer move. It
 * writes one custom property per letter, never triggers a render, and the CSS transition on
 * each letter smooths what happens between two events. There is one catalogue on the site, so
 * one module-level state is enough. Keyboard focus gets its own version from the stylesheet.
 */
import type { PointerEvent } from 'react'

/** Half-width of the swell around the cursor, in pixels. */
export const SWELL_RADIUS_PX = 150

/**
 * Weight of a letter from its distance to the cursor: 1 under it, 0 at `radius` and beyond,
 * along a cosine bell so that neither the peak nor the edges have a corner.
 */
export function swell(distance: number, radius: number): number {
  const reach = Math.min(Math.abs(distance) / radius, 1)
  return (1 + Math.cos(Math.PI * reach)) / 2
}

let hovered: HTMLElement | undefined

/** Returns the letters of a title to the stylesheet's care. */
function release(): void {
  for (const letter of hovered?.querySelectorAll<HTMLElement>('[data-letter]') ?? []) {
    letter.style.removeProperty('--w')
  }
}

/** `onPointerMove` of the element that wraps the catalogue. */
export function onTracklistPointerMove(event: PointerEvent<HTMLElement>): void {
  if (event.pointerType !== 'mouse' || document.documentElement.dataset['motion'] !== 'on') return

  const track =
    event.target instanceof Element
      ? (event.target.closest<HTMLElement>('[data-swell]') ?? undefined)
      : undefined
  if (track !== hovered) {
    release()
    hovered = track
  }
  for (const letter of track?.querySelectorAll<HTMLElement>('[data-letter]') ?? []) {
    const box = letter.getBoundingClientRect()
    const weight = swell(event.clientX - (box.left + box.width / 2), SWELL_RADIUS_PX)
    letter.style.setProperty('--w', weight.toFixed(3))
  }
}

/** `onPointerLeave` of the same element: everything goes back to rest. */
export function onTracklistPointerLeave(): void {
  release()
  hovered = undefined
}
