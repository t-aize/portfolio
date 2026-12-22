/**
 * The small, pure pieces of the living background, kept apart from WebGL so they can be tested.
 */

/** A colour as three floats between 0 and 1, the form a shader uniform expects. */
export type Rgb = readonly [red: number, green: number, blue: number]

/**
 * Parses a `#rrggbb` colour token.
 *
 * The background reads its palette from the same custom properties as the rest of the site
 * (`--paper`, `--wash-a` and so on), so flipping the record recolours it without the shader knowing
 * about themes. Anything that is not a six-digit hex colour yields `undefined`: the renderer
 * then keeps the colour it had.
 */
export function parseHex(value: string): Rgb | undefined {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value.trim())
  if (match === null) return undefined

  const [, red = '', green = '', blue = ''] = match
  return [
    Number.parseInt(red, 16) / 255,
    Number.parseInt(green, 16) / 255,
    Number.parseInt(blue, 16) / 255,
  ]
}

/** Above this pixel density the grain is already finer than the eye, and pixels cost frames. */
export const MAX_PIXEL_RATIO = 2

/** The field of tints is soft: one point of it for this many CSS pixels is enough. */
export const FIELD_STEP = 3

/** Pixels of the canvas in one CSS pixel. */
export function bufferScale(pixelRatio: number): number {
  return Math.min(Math.max(pixelRatio, 1), MAX_PIXEL_RATIO)
}

/** Size of the canvas along one axis, for a CSS length and a device pixel ratio. */
export function bufferSize(cssPixels: number, pixelRatio: number): number {
  return Math.max(1, Math.round(cssPixels * bufferScale(pixelRatio)))
}

/** Size of the field along one axis. It does not depend on the density of the screen. */
export function fieldSize(cssPixels: number): number {
  return Math.max(2, Math.ceil(cssPixels / FIELD_STEP))
}

/**
 * Where the light goes when no mouse leads it: a slow walk around the upper right of the page.
 * A phone has no pointer, and without this it would miss the glow and the lens altogether.
 */
export function wander(seconds: number): { readonly x: number; readonly y: number } {
  return {
    x: 0.6 + Math.sin(seconds * 0.21) * 0.3,
    y: 0.64 + Math.sin(seconds * 0.13 + 1.1) * 0.24,
  }
}

/** How far down the page the visitor is, from 0 (top) to 1 (bottom). 0 when nothing scrolls. */
export function scrollProgress(
  scrollTop: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const range = scrollHeight - viewportHeight
  return range <= 0 ? 0 : Math.min(1, Math.max(0, scrollTop / range))
}
