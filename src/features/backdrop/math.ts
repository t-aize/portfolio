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

/** The background is a soft wash: half the CSS resolution is indistinguishable and four times cheaper. */
export const RESOLUTION = 0.5

/** Above this pixel density the extra pixels cost a mid-range phone frames and show nothing. */
export const MAX_PIXEL_RATIO = 1.5

/** Size of the drawing buffer along one axis, for a CSS length and a device pixel ratio. */
export function bufferSize(cssPixels: number, pixelRatio: number): number {
  return Math.max(1, Math.round(cssPixels * Math.min(pixelRatio, MAX_PIXEL_RATIO) * RESOLUTION))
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
