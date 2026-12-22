/**
 * The way a paper plane goes: off in the direction it was thrown, once around, and out of the
 * page by the side.
 *
 * Pure functions. Distances are in pixels, from the top left corner of the plane, with y going
 * down as on a screen.
 */
export interface Point {
  readonly x: number
  readonly y: number
}

/** The nose of the plane at rest: up and to the left, at this many degrees over the line. */
export const NOSE = 39

/** Slower than this when it is let go, in pixels per second, the plane was only put down. */
const THROWN = 180

/** How far past the edge it goes, so that nothing of it is left on the page. */
const BEYOND = 90

/** The direction of the nose at rest. */
export const AT_REST: Point = {
  x: -Math.cos((NOSE * Math.PI) / 180),
  y: -Math.sin((NOSE * Math.PI) / 180),
}

/** The direction of a throw, or nothing when the hand was almost still. */
export function throwDirection(velocity: Point): Point | undefined {
  const speed = Math.hypot(velocity.x, velocity.y)
  if (speed < THROWN) return undefined
  return { x: velocity.x / speed, y: velocity.y / speed }
}

export interface Flight {
  readonly path: string
  readonly side: 'left' | 'right'
}

interface FlightOptions {
  /** Middle of the plane. */
  readonly from: Point
  readonly direction: Point
  /** From the middle of the plane to each edge of the page. */
  readonly room: { readonly left: number; readonly right: number }
}

export function flight({ from, direction, room }: FlightOptions): Flight {
  const side = direction.x > 0 ? 'right' : 'left'
  const sign = side === 'right' ? 1 : -1
  const run = Math.max(room[side], 60)
  const radius = Math.min(Math.max(run * 0.09, 26), 84)
  const at = (x: number, y: number) => `${(from.x + x).toFixed(1)} ${(from.y + y).toFixed(1)}`

  // The bottom of the loop, where the plane flies level.
  const loop = { x: sign * run * 0.5, y: -radius * 0.6 }
  const push = run * 0.26
  // On a screen, a loop that goes up turns against the clock when the plane goes right.
  const half = (y: number) =>
    `a${radius.toFixed(1)} ${radius.toFixed(1)} 0 0 ${sign === 1 ? 0 : 1} 0 ${y.toFixed(1)}`

  return {
    side,
    path: [
      `M${at(0, 0)}`,
      `C${at(direction.x * push, direction.y * push)} ${at(loop.x - sign * push, loop.y)} ${at(loop.x, loop.y)}`,
      half(-radius * 2),
      half(radius * 2),
      `C${at(loop.x + sign * push * 0.7, loop.y)} ${at(sign * run * 0.85, loop.y - radius)} ${at(sign * (run + BEYOND), loop.y - radius * 3)}`,
    ].join(' '),
  }
}
