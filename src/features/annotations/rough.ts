/**
 * Lines drawn by hand: the pencil marks under and around the annotated words.
 *
 * Each function returns the `d` of an SVG path for a box of a given size. The wobble comes from
 * a seeded generator, so a word always gets the same mark, and two words never do.
 */
import { type Random, seeded } from '#/lib/random'

export type Mark = 'underline' | 'circle'

/** A number around zero, up to `amount` on either side. */
function jitter(random: Random, amount: number): number {
  return (random() - 0.5) * 2 * amount
}

function point(x: number, y: number): string {
  return `${x.toFixed(1)} ${y.toFixed(1)}`
}

/** Two strokes under the word: the pencil goes right, then comes back a little lower. */
export function underlinePath(width: number, height: number, seed: number): string {
  const random = seeded(seed)
  const y = height * 0.94
  const sag = height * 0.05
  const start = point(-2, y + jitter(random, sag))
  const bend = point(width * (0.4 + random() * 0.2), y + sag * 1.6 + jitter(random, sag))
  const end = point(width + 3, y - sag + jitter(random, sag))
  const back = point(width * (0.45 + random() * 0.2), y + sag * 1.4)
  const stop = point(width * (0.12 + random() * 0.1), y + sag * 3)
  return `M${start} Q${bend} ${end} Q${back} ${stop}`
}

/** A loop around the word that overshoots its own start, as a hand does. */
export function circlePath(width: number, height: number, seed: number): string {
  const random = seeded(seed)
  const centre = { x: width / 2, y: height * 0.54 }
  const radius = { x: width / 2 + height * 0.2, y: height * 0.52 }
  const steps = 14
  const first = -2.5
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    // A little more than a full turn, drifting outwards at the end.
    const angle = first + (index / steps) * Math.PI * 2.16
    const drift = 1 + (index / steps) * 0.07 + jitter(random, 0.022)
    return {
      x: centre.x + Math.cos(angle) * radius.x * drift,
      y: centre.y + Math.sin(angle) * radius.y * drift,
    }
  })
  const [start, ...rest] = points
  if (start === undefined) return ''

  // Each point is the bend between two midpoints: a smooth line through a rough one.
  const curves = rest.slice(0, -1).map((current, index) => {
    const next = rest[index + 1] ?? current
    return `Q${point(current.x, current.y)} ${point((current.x + next.x) / 2, (current.y + next.y) / 2)}`
  })
  return `M${point(start.x, start.y)} ${curves.join(' ')}`
}

export function markPath(mark: Mark, width: number, height: number, seed: number): string {
  return mark === 'circle' ? circlePath(width, height, seed) : underlinePath(width, height, seed)
}

/** A seed from a word, so each one keeps its own mark. */
export function seedOf(text: string): number {
  let seed = 7
  for (const character of text) seed = (seed * 31 + (character.codePointAt(0) ?? 0)) % 2_147_483_647
  return seed
}

/** A straight line that is not quite: it bends a little in the middle. */
export function linePath(
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
  seed: number,
): string {
  const random = seeded(seed)
  const slack = Math.hypot(to.x - from.x, to.y - from.y) * 0.035
  const bend = point(
    (from.x + to.x) / 2 + jitter(random, slack),
    (from.y + to.y) / 2 + jitter(random, slack),
  )
  return `M${point(from.x, from.y)} Q${bend} ${point(to.x, to.y)}`
}

/** A box drawn in one go: its corners do not quite meet. */
export function boxPath(x: number, y: number, width: number, height: number, seed: number): string {
  const random = seeded(seed)
  const slack = Math.min(width, height, 14) * 0.13
  const corner = (cx: number, cy: number) =>
    point(cx + jitter(random, slack), cy + jitter(random, slack))
  return `M${corner(x, y)} L${corner(x + width, y)} L${corner(x + width, y + height)} L${corner(x, y + height)} L${corner(x, y)}`
}

/** A pencil going back and forth to fill a box, from its top to its bottom. */
export function scribblePath(
  x: number,
  y: number,
  width: number,
  height: number,
  gap: number,
  seed: number,
): string {
  const random = seeded(seed)
  const turns = Math.max(Math.round(height / gap), 1)
  const points = Array.from({ length: turns + 1 }, (_, index) =>
    point(
      (index % 2 === 0 ? x : x + width) + jitter(random, width * 0.06),
      y + (index / turns) * height,
    ),
  )
  return `M${points.join(' L')}`
}

/** Slanted strokes side by side, to shade a box. */
export function hatchPath(
  x: number,
  y: number,
  width: number,
  height: number,
  gap: number,
  seed: number,
): string {
  const random = seeded(seed)
  const strokes = Math.max(Math.round(width / gap), 1)
  return Array.from({ length: strokes }, (_, index) => {
    const left = x + index * gap + jitter(random, gap * 0.15)
    return `M${point(left, y + height)} L${point(left + gap, y)}`
  }).join(' ')
}
