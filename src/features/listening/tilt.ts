/**
 * Tilting a record under the pointer.
 *
 * A physical object held in the hand is never seen exactly from the front. Under a mouse, each
 * record leans away from the cursor, as if pressed where it is touched: `--rx` and `--ry` are
 * written on the object and read by `design/objects.css`, where a transition smooths the
 * movement between two pointer events and brings the object back to rest when the mouse
 * leaves. A movement interrupted halfway simply continues from where it is.
 *
 * A finger turns it too, by dragging sideways across it; a plain tap still opens it, and the
 * record settles back when the finger lifts. Keyboard focus has its own resting tilt in the
 * stylesheet. Nothing happens under reduced motion.
 */
/**
 * What the handlers read from a pointer event. A React `PointerEvent<HTMLElement>` is one, and
 * so is a plain object in a test.
 */
export interface ObjectPointer {
  readonly type: string
  readonly pointerType: string
  readonly pointerId: number
  readonly clientX: number
  readonly clientY: number
  readonly currentTarget: HTMLElement
}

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

/**
 * A finger turns a record by dragging across it. Sideways only: the object lets vertical
 * swipes through to the page (`touch-action: pan-y` in objects.css), and the browser cancels
 * the pointer as soon as one becomes a scroll. Below this distance a touch is still a tap.
 */
export const DRAG_THRESHOLD_PX = 6

interface Touch {
  readonly startX: number
  dragging: boolean
}

/** The finger on each object, while it is down. */
const touches = new WeakMap<HTMLElement, Touch>()

/** Objects that were just turned by a finger: the click that follows the lift is not a press. */
const turned = new WeakSet<HTMLElement>()

function moves(): boolean {
  return document.documentElement.dataset['motion'] === 'on'
}

function lean(object: HTMLElement, x: number, y: number): void {
  const { rx, ry } = tiltFor(x, y, object.getBoundingClientRect())
  object.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
  object.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
  // The same lean as plain numbers, for the light: reflections, shades and the shadow.
  object.style.setProperty('--tx', (ry / MAX_TILT_DEG).toFixed(3))
  object.style.setProperty('--ty', (-rx / MAX_TILT_DEG).toFixed(3))
}

function rest(object: HTMLElement): void {
  for (const property of ['--rx', '--ry', '--tx', '--ty']) object.style.removeProperty(property)
}

/** `onPointerDown` of an object: a finger lands on it. */
export function onObjectPointerDown(event: ObjectPointer): void {
  if (event.pointerType === 'mouse' || !moves()) return
  touches.set(event.currentTarget, { startX: event.clientX, dragging: false })
}

/** `onPointerMove` of an object: a mouse over it, or a finger dragging across it. */
export function onObjectPointerMove(event: ObjectPointer): void {
  if (!moves()) return
  const object = event.currentTarget

  if (event.pointerType === 'mouse') {
    lean(object, event.clientX, event.clientY)
    return
  }

  const touch = touches.get(object)
  if (touch === undefined) return
  if (!touch.dragging && Math.abs(event.clientX - touch.startX) < DRAG_THRESHOLD_PX) return
  if (!touch.dragging) {
    touch.dragging = true
    // Keep the drag when the finger slides past the edge of the object.
    object.setPointerCapture(event.pointerId)
  }
  lean(object, event.clientX, event.clientY)
}

/** `onPointerUp` and `onPointerCancel` of an object: the finger lifts, the record settles. */
export function onObjectPointerEnd(event: ObjectPointer): void {
  const object = event.currentTarget
  const touch = touches.get(object)
  if (touch === undefined) return
  touches.delete(object)
  if (touch.dragging && event.type === 'pointerup') turned.add(object)
  rest(object)
}

/** `onPointerLeave` of an object: back to rest, through the stylesheet's transition. */
export function onObjectPointerLeave(event: ObjectPointer): void {
  if (touches.has(event.currentTarget)) return
  rest(event.currentTarget)
}

/**
 * Whether the click now arriving on `object` ends a drag rather than a press. Answers once:
 * the next click is a press again.
 */
export function endsDrag(object: HTMLElement): boolean {
  return turned.delete(object)
}
