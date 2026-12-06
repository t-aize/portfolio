/**
 * Tilting a record under the pointer.
 *
 * A physical object held in the hand is never seen exactly from the front. Under a mouse, each
 * record leans away from the cursor, as if pressed where it is touched: `--rx` and `--ry` are
 * written on the object and read by `design/objects.css`, where a transition smooths the
 * movement between two pointer events and brings the object back to rest when the mouse
 * leaves. A movement interrupted halfway simply continues from where it is.
 *
 * Mouse only: a finger hides what it touches, and keyboard focus has its own resting tilt in
 * the stylesheet. Nothing happens under reduced motion.
 */
import type { PointerEvent } from 'react'

/** The lean at the very edge of the object, in degrees. */
export const MAX_TILT_DEG = 16

interface Box {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

/**
 * Rotation of an object for a pointer at (`x`, `y`) in the same coordinates as its box.
 * The centre gives no rotation; the side under the pointer moves away from the viewer.
 */
export function tiltFor(x: number, y: number, box: Box): { rx: number; ry: number } {
  const horizontal = Math.min(1, Math.max(-1, ((x - box.left) / box.width) * 2 - 1))
  const vertical = Math.min(1, Math.max(-1, ((y - box.top) / box.height) * 2 - 1))
  return { rx: -vertical * MAX_TILT_DEG, ry: horizontal * MAX_TILT_DEG }
}

/** `onPointerMove` of an object. */
export function onObjectPointerMove(event: PointerEvent<HTMLElement>): void {
  if (event.pointerType !== 'mouse' || document.documentElement.dataset['motion'] !== 'on') return

  const object = event.currentTarget
  const { rx, ry } = tiltFor(event.clientX, event.clientY, object.getBoundingClientRect())
  object.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
  object.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
  // The same lean as plain numbers, for the light: reflections, shades and the shadow.
  object.style.setProperty('--tx', (ry / MAX_TILT_DEG).toFixed(3))
  object.style.setProperty('--ty', (-rx / MAX_TILT_DEG).toFixed(3))
}

/** `onPointerLeave` of an object: back to rest, through the stylesheet's transition. */
export function onObjectPointerLeave(event: PointerEvent<HTMLElement>): void {
  for (const property of ['--rx', '--ry', '--tx', '--ty']) {
    event.currentTarget.style.removeProperty(property)
  }
}
