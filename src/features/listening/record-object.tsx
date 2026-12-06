/**
 * A record as a physical object: a compact disc in its jewel case, or a vinyl in its sleeve.
 *
 * This component is only the anatomy: nested boxes with class names, back to front. How they
 * sit in space, in which order they move and what they look like is all in
 * `design/objects.css`, driven by `data-open` on the surrounding release and by the tilt.
 *
 * Two kinds of things are printed on the objects, and they must not be confused:
 * - the cover, which is the official artwork, never recoloured (see `content/listening.ts`):
 *   whole on the front of the case or the sleeve, and cut to the round of a compact disc,
 *   the way pressed discs carry the artwork of their release;
 * - everything else (the paper band, the names on the disc, the centre label of a vinyl, the
 *   words scratched near the centre, the note and the card), which is drawn for this site from
 *   the facts of the release: its names, its year, and the sentence Tom wrote about it. No
 *   logo, no layout of the original edition.
 *
 * Names are of every length, and the places they are printed on are small: each one is set at
 * the size at which it fits its area (see `print-fit.ts`).
 *
 * The whole body is hidden from assistive technology: the button around it names the release,
 * and every word printed here is also in the text beside the object.
 */
import { Ja } from '#/components/typography/ja'
import { COVER_SIZE, type Format, type Release } from '#/content/listening'
import { cssVars } from '#/lib/css-vars'

import { type AreaName, AREAS, bandNames, edgeNames, fitScale } from './print-fit'

/**
 * Colours of the printed matter, one per record in shelf order, then again from the start:
 * vermilion, pine, ochre, plum. They are inks, the same on both sides of the site.
 */
export const TINTS = ['#ad3a21', '#34584a', '#b47a1f', '#6a3550'] as const

/** The ink of the record at `index` on the shelf. */
export function tintFor(index: number): string {
  return TINTS[index % TINTS.length] ?? TINTS[0]
}

interface RecordObjectProps {
  readonly release: Release
  readonly format: Format
  /** Public path of the cover image. */
  readonly cover: string
  /** Position on the shelf, from 0: it picks the ink. */
  readonly index: number
  /** Localised words printed on the papers. */
  readonly kindLabel: string
  readonly note: string
  /** The copyright line published with the release, when the cover fetch recorded one. */
  readonly credit: string | undefined
  /** The words scratched near the centre of the disc, in the language of the page. */
  readonly etching: string
}

export function RecordObject({
  release,
  format,
  cover,
  index,
  kindLabel,
  note,
  credit,
  etching,
}: RecordObjectProps) {
  return (
    <span
      aria-hidden="true"
      data-promo={release.group === 'promo' ? '' : undefined}
      className="object-body"
      style={cssVars({ '--tint': tintFor(index) })}
    >
      {format === 'cd' ? (
        <CompactDisc
          release={release}
          kindLabel={kindLabel}
          note={note}
          credit={credit}
          cover={cover}
          etching={etching}
        />
      ) : (
        <Vinyl
          release={release}
          kindLabel={kindLabel}
          note={note}
          credit={credit}
          cover={cover}
          etching={etching}
        />
      )}
    </span>
  )
}

interface PartsProps {
  readonly release: Release
  readonly kindLabel: string
  readonly note: string
  readonly credit: string | undefined
  /** Public path of the cover image. */
  readonly cover: string
  readonly etching: string
}

/** A jewel case, back to front: floor, walls, tray, note, disc (a slab), lid (a slab too). */
function CompactDisc({ release, kindLabel, note, credit, cover, etching }: PartsProps) {
  const edge = edgeNames(release)
  const band = bandNames(release)
  const promo = release.group === 'promo'

  return (
    <>
      <span className="cd-floor" />
      <span className="wall cd-wall" data-side="top" />
      <span className="wall cd-wall" data-side="bottom" />
      <span className="wall cd-wall" data-side="right" />
      <span
        className="wall cd-wall print-caps"
        data-side="left"
        style={cssVars({ '--fit': edge.scale })}
      >
        {edge.artist ? <span>{release.artist}</span> : null}
        <span>{release.title}</span>
      </span>
      <span className="cd-tray" />

      <span className="cd-note">
        <span className="cd-note-top">
          <PaperHeading
            release={release}
            kindLabel={kindLabel}
            title="noteTitle"
            artist="noteArtist"
          />
        </span>
        <span className="cd-note-flap">
          <span className="cd-note-in">
            <Print area="noteText" className="paper-line">
              {note}
            </Print>
            {credit === undefined ? null : <span className="paper-credit">{credit}</span>}
          </span>
          <span className="cd-note-out">
            <Ja term="signature" />
          </span>
        </span>
      </span>

      <span className="cd-disc">
        <span className="cd-disc-turn">
          <span className="cd-rim" />
          <span className="cd-rim" />
          <span className="cd-rim" />
          {/* A pressed disc carries the artwork of its release, under the rings of the hub. */}
          <span className="cd-face cd-print" style={cssVars({ '--art': `url("${cover}")` })}>
            <Print area="discArtist" className="cd-print-artist print-caps">
              {release.artist}
            </Print>
            <Print area="discTitle" className="cd-print-title">
              {release.title}
            </Print>
            <span className="cd-print-year print-caps">{release.year}</span>
            <Etching id={`etching-${release.slug}`} text={etching} radius={16.4} />
          </span>
          <span className="cd-face cd-data" />
        </span>
      </span>

      <span className="cd-lid">
        <span className="cd-lid-front">
          <Artwork cover={cover} />
          <span className="obi" style={cssVars({ '--fit': band.scale })}>
            {/* The hidden one is marked as a sample copy, the way Japanese pressings do. */}
            <span className="obi-mark print-caps">
              {promo ? <Ja term="promo" className="obi-promo" /> : kindLabel}
            </span>
            <OfficialName original={release.originalTitle} fallback={release.title} title />
            {band.artist ? (
              <OfficialName original={release.originalArtist} fallback={release.artist} />
            ) : null}
            <span className="obi-year print-caps">{release.year}</span>
          </span>
          {release.favourite ? <HypeSticker /> : null}
        </span>
        <span className="cd-lid-edge" data-side="top" />
        <span className="cd-lid-edge" data-side="bottom" />
        <span className="cd-lid-edge" data-side="right" />
        <span className="cd-lid-back" />
      </span>
    </>
  )
}

/** A record sleeve, back to front: back, edges, record, inner sleeve, card, front. */
function Vinyl({ release, kindLabel, note, credit, cover, etching }: PartsProps) {
  return (
    <>
      <span className="lp-back" />
      <span className="wall lp-edge" data-side="top" />
      <span className="wall lp-edge" data-side="bottom" />
      <span className="wall lp-edge" data-side="left" />
      <span className="lp-record">
        <span className="lp-rim" />
        <span className="lp-disc">
          <span className="lp-label">
            <Print area="labelArtist" className="lp-label-artist print-caps">
              {release.artist}
            </Print>
            <Print area="labelTitle" className="lp-label-title">
              {release.title}
            </Print>
            <span className="lp-label-year print-caps">{release.year}</span>
          </span>
          <Etching id={`etching-${release.slug}`} text={etching} radius={20.2} />
        </span>
      </span>

      <span className="lp-inner" />

      <span className="lp-card">
        <span className="lp-card-sheet">
          <PaperHeading
            release={release}
            kindLabel={kindLabel}
            title="cardTitle"
            artist="cardArtist"
          />
          <Print area="cardText" className="paper-line">
            {note}
          </Print>
          {credit === undefined ? null : <span className="paper-credit">{credit}</span>}
        </span>
      </span>

      <span className="lp-front">
        <Artwork cover={cover} />
        {release.favourite ? <HypeSticker /> : null}
      </span>
    </>
  )
}

interface EtchingProps {
  /** Unique on the page: the text follows the path of this id. */
  readonly id: string
  readonly text: string
  /** Radius of the circle the words follow, in hundredths of the disc's width. */
  readonly radius: number
}

/**
 * Words scratched around the centre of a disc, in the smooth band between the music and the
 * label. Set on a circle with an SVG text path, small enough to be missed: finding them is the
 * point (see `etching` in `content/listening.ts`).
 */
function Etching({ id, text, radius }: EtchingProps) {
  const circle = `M 50,50 m -${radius},0 a ${radius},${radius} 0 1,1 ${radius * 2},0 a ${radius},${radius} 0 1,1 -${radius * 2},0`

  return (
    <svg viewBox="0 0 100 100" className="etching">
      <path id={id} d={circle} fill="none" />
      <text>
        <textPath href={`#${id}`}>{text}</textPath>
      </text>
    </svg>
  )
}

/**
 * The official artwork, whole and as published. Its `alt` is empty because the button around
 * the object already names the release: read twice, it would be noise.
 */
function Artwork({ cover }: { readonly cover: string }) {
  return (
    <img
      src={cover}
      alt=""
      width={COVER_SIZE}
      height={COVER_SIZE}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  )
}

interface PrintProps {
  /** Where the text is printed: it decides how large it can be. */
  readonly area: AreaName
  readonly className: string
  readonly children: string
}

/** A name or a sentence printed on an object, at the size at which it fits its area. */
function Print({ area, className, children }: PrintProps) {
  return (
    <span
      className={`fit ${className}`}
      style={cssVars({ '--fit': fitScale(children, AREAS[area]), '--lines': AREAS[area].lines })}
    >
      {children}
    </span>
  )
}

interface PaperHeadingProps {
  readonly release: Release
  readonly kindLabel: string
  /** The areas of the paper this heading is printed on. */
  readonly title: AreaName
  readonly artist: AreaName
}

/** What both papers start with: the title, then who and when. */
function PaperHeading({ release, kindLabel, title, artist }: PaperHeadingProps) {
  return (
    <>
      <Print area={title} className="paper-title">
        {release.title}
      </Print>
      <Print area={artist} className="paper-line">
        {release.artist}
      </Print>
      <span className="paper-line print-caps">
        {kindLabel}, {release.year}
      </span>
    </>
  )
}

interface OfficialNameProps {
  /** The name as published in Japanese, when the release has one. */
  readonly original: string | undefined
  readonly fallback: string
  readonly title?: boolean
}

/** A name on the band: in Japanese when that is how it was published, marked as such. */
function OfficialName({ original, fallback, title = false }: OfficialNameProps) {
  return (
    <span
      lang={original === undefined ? undefined : 'ja'}
      className={title ? 'obi-title' : undefined}
    >
      {original ?? fallback}
    </span>
  )
}

interface StarIconProps {
  readonly className?: string
}

/** A five-pointed star, drawn rather than typed: a glyph would change with the font. */
export function StarIcon({ className }: StarIconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
      />
    </svg>
  )
}

/**
 * The sticker of the favourite record. Japanese releases often carry a round sticker on the
 * shrink-wrap (a "hype sticker") that says why this one matters; here it is a star, on the
 * plastic of the case, above the artwork and never on it. It turns a little under the pointer
 * (`.hype-sticker` in design/objects.css). The words are in the text beside the object.
 */
function HypeSticker() {
  return (
    <span className="hype-sticker">
      <StarIcon className="hype-sticker-star" />
    </span>
  )
}
