/**
 * The record of the cover, as plain SVG text, for the icons and the social images.
 *
 * It takes its proportions from the same module as the record of the site
 * (`src/features/cover/geometry.ts`) and its colours from the same stylesheet, so an image that
 * is shared shows the disc the page shows. It is written in the units of that module: a square
 * of 1000, with the disc in the middle.
 */
import {
  ARM_LENGTH,
  armAngle,
  bandRadius,
  bandWidth,
  CENTRE,
  circle,
  grooves,
  INNER,
  LABEL,
  OUTER,
  PIVOT,
} from '../src/features/cover/geometry.ts'

export interface VinylColours {
  readonly vinyl: string
  readonly deep: string
  readonly ink: string
  readonly light: string
  readonly label: string
  readonly labelInk: string
}

/** Edge of the disc: a little past its last groove. */
export const DISC_RADIUS = OUTER + 14

const middle = `cx="${CENTRE}" cy="${CENTRE}"`

/** Titles start at different places around the disc, as on the cover. */
const TITLE_STEP = 61

interface DiscOptions {
  readonly colours: VinylColours
  /** Titles engraved along the bands, the first on the outside, on the band that plays. */
  readonly titles: readonly string[]
  readonly font: string
  /** How far the disc has turned, in degrees. */
  readonly turn: number
}

/** The disc with its grooves, its titles and its empty label. */
export function discSvg({ colours, titles, font, turn }: DiscOptions): string {
  const count = titles.length
  const bands = titles.map((_, index) => {
    const lines = grooves(index, count).map(
      (groove) =>
        `<circle ${middle} r="${groove.radius}" stroke="${colours.ink}" stroke-width="${groove.width}" opacity="${groove.opacity}"/>`,
    )
    const playing =
      index === 0
        ? `<circle ${middle} r="${bandRadius(0, count)}" stroke="${colours.light}" stroke-width="${bandWidth(count) - 5}" opacity="0.92"/>`
        : ''
    const silence = `<circle ${middle} r="${bandRadius(index, count) - bandWidth(count) / 2}" stroke="${colours.deep}" stroke-width="4"/>`
    return `<g fill="none">${playing}${lines.join('')}${silence}</g>`
  })
  const paths = titles.map(
    (_, index) => `<path id="band-${index}" d="${circle(bandRadius(index, count) - 9)}"/>`,
  )
  const engraved = titles.flatMap((title, index) =>
    [0, 180].map((half) => {
      const [fill, edge] =
        index === 0 ? [colours.ink, colours.light] : [colours.light, colours.vinyl]
      const text = `<textPath href="#band-${index}" startOffset="25%" text-anchor="middle">${title}</textPath>`
      const place = `transform="rotate(${index * TITLE_STEP + half} ${CENTRE} ${CENTRE})" font-family="${font}" font-size="30" letter-spacing="1.2"`
      // The edge first, then the letters: they stay clear of the grooves they are cut in.
      return `<text ${place} fill="${edge}" stroke="${edge}" stroke-width="9" stroke-linejoin="round">${text}</text><text ${place} fill="${fill}">${text}</text>`
    }),
  )

  return [
    `<defs>${paths.join('')}</defs>`,
    `<g transform="rotate(${turn} ${CENTRE} ${CENTRE})">`,
    `<circle ${middle} r="${DISC_RADIUS}" fill="${colours.vinyl}"/>`,
    `<circle ${middle} r="${DISC_RADIUS - 7}" fill="none" stroke="${colours.deep}" stroke-width="14" opacity="0.8"/>`,
    ...bands,
    ...engraved,
    `<circle ${middle} r="${INNER - 6}" fill="${colours.deep}" opacity="0.55"/>`,
    `</g>`,
    `<circle ${middle} r="${LABEL}" fill="${colours.label}"/>`,
  ].join('')
}

/** The light on the disc: two soft wedges, which do not turn with it. */
export function lightSvg(): string {
  const far = DISC_RADIUS * 1.2
  const wedge = (degrees: number, strength: number) =>
    `<path transform="rotate(${degrees} ${CENTRE} ${CENTRE})" d="M${CENTRE} ${CENTRE} L${CENTRE - far * 0.2} ${CENTRE - far} L${CENTRE + far * 0.2} ${CENTRE - far} Z" fill="#fff" opacity="${strength}"/>`
  return [
    `<defs><clipPath id="grooved"><path clip-rule="evenodd" d="${circle(DISC_RADIUS)} Z ${circle(LABEL)} Z"/></clipPath>`,
    `<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="26"/></filter></defs>`,
    `<g clip-path="url(#grooved)"><g filter="url(#soft)">${wedge(44, 0.24)}${wedge(224, 0.17)}</g></g>`,
  ].join('')
}

interface ArmOptions {
  readonly ink: string
  readonly base: string
  readonly signal: string
  /** How many bands the disc has: the needle is on the first. */
  readonly count: number
  /** How thick it is drawn: 1 as on the site, more to stay visible in an icon. */
  readonly weight: number
}

/** The arm, with its needle on the first band. */
export function armSvg({ ink, base, signal, count, weight }: ArmOptions): string {
  return [
    `<g transform="translate(${PIVOT.x} ${PIVOT.y}) rotate(${armAngle(bandRadius(0, count))})" fill="${ink}">`,
    `<path d="M0 -66 V${ARM_LENGTH - 60}" stroke="${ink}" stroke-width="${10 * weight}" stroke-linecap="round"/>`,
    `<g transform="scale(${weight} 1)"><rect x="-19" y="-88" width="38" height="44" rx="6"/>`,
    `<path d="M-13 ${ARM_LENGTH - 62} h26 l-4 62 h-18 z"/></g>`,
    `<circle cy="${ARM_LENGTH - 7}" r="5" fill="${signal}"/>`,
    `</g>`,
    `<circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="${30 * Math.sqrt(weight)}" fill="${base}" stroke="${ink}" stroke-width="5"/>`,
    `<circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="${9 * weight}" fill="${signal}"/>`,
  ].join('')
}
