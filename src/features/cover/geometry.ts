/**
 * The geometry of the record on the cover, in the units of its drawing: a square of 1000 with
 * the disc in the middle.
 *
 * Pure functions, so the drawing, the pointer and the arm agree on where a track is.
 */
import { seeded } from '#/lib/random'

export const VIEW = 1000
export const CENTRE = VIEW / 2

/** The grooves run between these two circles. Inside the smaller one is the label. */
export const OUTER = 462
export const INNER = 200
export const LABEL = 170

/** Where the arm is fixed, how long it is, and where it waits when nothing plays. */
export const PIVOT = { x: 958, y: 112 } as const
const ARM = 556
export const ARM_AT_REST = -9

const TURN = 360

/** Middle of the band of a track, from the centre. The first track is on the outside. */
export function bandRadius(index: number, count: number): number {
  return OUTER - bandWidth(count) * (index + 0.5)
}

export function bandWidth(count: number): number {
  return (OUTER - INNER) / count
}

/** The track at a distance from the centre: a position, "label", or nothing off the disc. */
export function bandAt(distance: number, count: number): number | 'label' | undefined {
  if (distance <= LABEL) return 'label'
  if (distance > OUTER + 12) return undefined
  const index = Math.floor((OUTER - distance) / bandWidth(count))
  return Math.min(Math.max(index, 0), count - 1)
}

const DEGREES = 180 / Math.PI

/**
 * Angle of the arm, in degrees from straight down, that puts its needle on a circle of a given
 * radius. The pivot, the centre and the needle make a triangle whose three sides are known.
 */
export function armAngle(radius: number): number {
  const dx = CENTRE - PIVOT.x
  const dy = CENTRE - PIVOT.y
  const distance = Math.hypot(dx, dy)
  const cosine = (distance ** 2 + ARM ** 2 - radius ** 2) / (2 * distance * ARM)
  const towardsCentre = Math.atan2(dy, dx) * DEGREES
  return towardsCentre - 90 - Math.acos(Math.min(Math.max(cosine, -1), 1)) * DEGREES
}

/** The arm cannot go further in than the last band. */
export function armLimit(count: number): number {
  return armAngle(bandRadius(count - 1, count))
}

/** Distance from the centre to the needle, for an angle of the arm: `armAngle` the other way. */
export function needleRadius(angle: number): number {
  const turned = angle / DEGREES
  const x = PIVOT.x - Math.sin(turned) * ARM
  const y = PIVOT.y + Math.cos(turned) * ARM
  return Math.hypot(x - CENTRE, y - CENTRE)
}

/** Angle of a point around the pivot of the arm, counted like the angle of the arm. */
export function angleAtPivot(
  box: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  x: number,
  y: number,
): number {
  const across = x - box.left - (PIVOT.x / VIEW) * box.width
  const down = y - box.top - (PIVOT.y / VIEW) * box.height
  return Math.atan2(-across, down) * DEGREES
}

/** Length of the arm, for its drawing. */
export const ARM_LENGTH = ARM

/** Angle of a point around the centre of a box, in degrees. */
export function angleIn(
  box: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  x: number,
  y: number,
): number {
  return Math.atan2(y - box.top - box.height / 2, x - box.left - box.width / 2) * DEGREES
}

/** The shortest way from an angle to another, from -180 to 180. */
export function turnBetween(from: number, to: number): number {
  return ((((to - from + TURN / 2) % TURN) + TURN) % TURN) - TURN / 2
}

export interface Groove {
  readonly radius: number
  readonly width: number
  readonly opacity: number
}

/** Lines of one band. Loud and quiet passages show on a record: no two bands look the same. */
export function grooves(index: number, count: number): Groove[] {
  const random = seeded(index * 97 + 11)
  const lines = 7
  const width = bandWidth(count)
  const start = bandRadius(index, count) + width / 2
  return Array.from({ length: lines }, (_, line) => ({
    radius: Math.round((start - (width * (line + 1)) / (lines + 1)) * 10) / 10,
    width: Math.round((0.8 + random() * 1.6) * 10) / 10,
    opacity: Math.round((0.12 + random() * 0.26) * 100) / 100,
  }))
}

/** Circle written as a path, so a text can follow it. It starts on the left. */
export function circle(radius: number): string {
  return `M${CENTRE - radius} ${CENTRE} a${radius} ${radius} 0 1 1 ${radius * 2} 0 a${radius} ${radius} 0 1 1 ${-radius * 2} 0`
}

/** Held this long before it moves, a finger wants the disc and not the page. */
const PRESS_MS = 120

/** Whether a finger that moves on the disc turns it, rather than scrolling the page. */
export function takesFinger(whole: boolean, pressedFor: number): boolean {
  return whole || pressedFor >= PRESS_MS
}
