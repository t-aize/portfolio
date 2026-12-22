/** Angles, in degrees, counted like CSS does: 0 to the right, 90 down. */
const TURN = 360

/** The shortest way from an angle to another, from -180 to 180. */
export function turnBetween(from: number, to: number): number {
  return ((((to - from + TURN / 2) % TURN) + TURN) % TURN) - TURN / 2
}

/** The angle of a direction. */
export function angleOf({ x, y }: { readonly x: number; readonly y: number }): number {
  return (Math.atan2(y, x) * TURN) / (2 * Math.PI)
}
