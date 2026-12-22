/**
 * Where a paper plane goes.
 *
 * Left to itself it makes a loop across the page, as large as the screen it is on. Thrown by
 * hand it goes straight on, as real ones do, until its nose meets an edge of the screen.
 *
 * Pure functions. Distances are in pixels, with y going down as on a screen.
 */
export interface Point {
  readonly x: number
  readonly y: number
}

/** Angle of the nose at rest: up, and to the left. */
export const AT_REST = -144

/** From the middle of the plane to its nose, in widths of the plane. */
export const NOSE = 0.53

/** Slower than this when it is let go, in pixels per second, the plane was only put down. */
const THROWN = 320

/** How far past the edge a loop ends, so that nothing of the plane is left on the page. */
const BEYOND = 90

function between(least: number, value: number, most: number): number {
  return Math.min(Math.max(value, least), most)
}

interface LoopOptions {
  /** Middle of the plane. */
  readonly from: Point
  /** From there to the left edge of the screen. */
  readonly run: number
  /** Height of the screen. */
  readonly height: number
}

export interface Loop {
  readonly path: string
  /** In seconds. A longer way takes longer, but not as much: the plane is faster on a big screen. */
  readonly duration: number
}

/** Off by the nose, once around, and out of the page by the left. */
export function loop({ from, run, height }: LoopOptions): Loop {
  const radius = between(26, run * 0.066, Math.max(height * 0.15, 26))
  const nose = (AT_REST * Math.PI) / 180
  const push = run * 0.26
  // The bottom of the loop, where the plane flies level.
  const foot = { x: -run * 0.5, y: -radius * 0.6 }
  const at = (x: number, y: number) => `${(from.x + x).toFixed(1)} ${(from.y + y).toFixed(1)}`
  const half = (y: number) => `a${radius.toFixed(1)} ${radius.toFixed(1)} 0 0 1 0 ${y.toFixed(1)}`

  return {
    path: [
      `M${at(0, 0)}`,
      `C${at(Math.cos(nose) * push, Math.sin(nose) * push)} ${at(foot.x + push, foot.y)} ${at(foot.x, foot.y)}`,
      half(-radius * 2),
      half(radius * 2),
      `C${at(foot.x - push * 0.7, foot.y)} ${at(-run * 0.85, foot.y - radius)} ${at(-(run + BEYOND), foot.y - radius * 3)}`,
    ].join(' '),
    duration: between(1.8, 1.7 + run / 2200, 3.4),
  }
}

/** The direction of a throw, or nothing when the hand was almost still. */
export function throwDirection(velocity: Point): Point | undefined {
  const speed = Math.hypot(velocity.x, velocity.y)
  if (speed < THROWN) return undefined
  return { x: velocity.x / speed, y: velocity.y / speed }
}

export interface Bounds {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

export type Edge = keyof Bounds

export interface Crash {
  readonly edge: Edge
  /** How far the plane goes before its nose touches. */
  readonly distance: number
}

/** The first edge the nose meets, going straight on. */
export function crashInto(from: Point, direction: Point, nose: number, bounds: Bounds): Crash {
  const { x, y } = direction
  const across: Crash =
    x < 0
      ? { edge: 'left', distance: (bounds.left - from.x) / x }
      : { edge: 'right', distance: x === 0 ? Infinity : (bounds.right - from.x) / x }
  const along: Crash =
    y < 0
      ? { edge: 'top', distance: (bounds.top - from.y) / y }
      : { edge: 'bottom', distance: y === 0 ? Infinity : (bounds.bottom - from.y) / y }
  const first = across.distance < along.distance ? across : along
  return { edge: first.edge, distance: Math.max(first.distance - nose, 0) }
}

/** A harder throw is a faster plane, within what the eye can follow on this screen. */
export function speedOf(velocity: Point, bounds: Bounds): number {
  const diagonal = Math.hypot(bounds.right - bounds.left, bounds.bottom - bounds.top)
  return between(diagonal * 0.8, Math.hypot(velocity.x, velocity.y), diagonal * 2.4)
}
