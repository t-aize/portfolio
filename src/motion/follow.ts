/**
 * Following a target with inertia, independently of the frame rate.
 *
 * Two things on the site trail the pointer instead of sticking to it: the glow of the
 * background and the tag over the tracklist. A fixed "10% of the way per frame" would be twice
 * as fast on a 120 Hz screen as on a 60 Hz one, and would stutter with the frame rate. This
 * version takes the elapsed time and a half-life (the time needed to cover half of the
 * remaining distance), so the movement is the same curve on every screen.
 *
 * @example
 * // Every frame. With a half-life of 90 ms, x is halfway to the pointer after 90 ms,
 * // three quarters of the way after 180 ms, whatever the number of frames in between.
 * x = follow(x, pointerX, elapsedMs, 90)
 */
export function follow(
  current: number,
  target: number,
  elapsedMs: number,
  halfLifeMs: number,
): number {
  return target + (current - target) * 0.5 ** (elapsedMs / halfLifeMs)
}
