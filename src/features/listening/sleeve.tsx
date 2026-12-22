/**
 * A sleeve: a square of card with a front, a back, and a band of paper around its spine.
 *
 * The front is the official artwork, untouched. The back is drawn here, with the real tracks and
 * their real lengths. The band is an obi: nearly every record sold in Japan wears one, and it is
 * pulled off by hand.
 */
import { AnimatePresence, motion, type MotionValue } from 'motion/react'
import type { ReactNode } from 'react'

import { COVER_SIZE, coverPath, type Release } from '#/content/listening'
import { useTranslation } from '#/hooks/use-locale'
import { cssVars } from '#/lib/css-vars'
import { isJapanese } from '#/lib/japanese-text'
import { HEAVY } from '#/motion/springs'

import { Barcode } from './barcode'
import { alsoOn, lengthOf, pressingOf, type Track } from './shelf'

/** Pulled further than this, in pixels, the band comes off. */
const TORN = 34

/** More tracks than this, and they are printed smaller. */
const LONG = 8

interface SleeveProps {
  readonly release: Release
  readonly flipped: boolean
  readonly banded: boolean
  /** The word its barcode says, and the letters of it that have been read. */
  readonly word: string
  readonly read: readonly number[]
  readonly onRead: (place: number) => void
  readonly onUnband: () => void
  /** Another record of the shelf was asked for. */
  readonly onPick: (index: number) => void
  /** How the hand tilts it, in degrees. */
  readonly tiltX: MotionValue<number>
  readonly tiltY: MotionValue<number>
}

export function Sleeve(props: SleeveProps) {
  const { release, flipped, banded, onUnband, tiltX, tiltY } = props

  return (
    <div className="sleeve-body" style={cssVars({ '--card': release.tint })}>
      <motion.div className="sleeve-body" style={{ rotateX: tiltX, rotateY: tiltY }}>
        <motion.div
          className="sleeve-body"
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 17 }}
        >
          <div className="sleeve-face" aria-hidden="true">
            <img
              src={coverPath(release.slug)}
              alt=""
              width={COVER_SIZE}
              height={COVER_SIZE}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
            <div className="sleeve-gloss" />
            <AnimatePresence initial={false}>
              {banded ? <Band key="band" release={release} onPull={onUnband} /> : null}
            </AnimatePresence>
          </div>
          <div className="sleeve-face sleeve-back" aria-hidden={!flipped} inert={!flipped}>
            <Back {...props} />
            <div
              aria-hidden="true"
              className={`sleeve-band-back transition-opacity duration-(--dur-kyu) ${banded ? '' : 'opacity-0'}`}
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

interface BandProps {
  readonly release: Release
  readonly onPull: () => void
}

function Band({ release, onPull }: BandProps) {
  return (
    <motion.div
      className="sleeve-band"
      drag="x"
      dragSnapToOrigin
      dragMomentum={false}
      dragElastic={0.6}
      dragConstraints={{ left: 0, right: 0 }}
      whileHover={{ x: -4 }}
      initial={{ x: '-140%', opacity: 0 }}
      animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
      exit={{
        x: '-190%',
        y: '9%',
        rotate: -13,
        opacity: 0,
        transition: { duration: 0.55, opacity: { duration: 0.2, delay: 0.35 } },
      }}
      transition={HEAVY}
      onPointerDown={(event) => {
        event.stopPropagation()
      }}
      onClick={(event) => {
        event.stopPropagation()
        onPull()
      }}
      onDragEnd={(_, { offset }) => {
        if (Math.abs(offset.x) > TORN) onPull()
      }}
    >
      <span className="sleeve-band-title">
        <Name>{release.originalTitle ?? release.title}</Name>
      </span>
      <span className="sleeve-band-artist">
        <Name>{release.originalArtist ?? release.artist}</Name>
      </span>
      <span className="sleeve-band-label">{release.label}</span>
    </motion.div>
  )
}

/** A name from a release, in the font of its script. */
function Name({ children }: { readonly children: string }) {
  return Array.from(children).some(isJapanese) ? (
    <span lang="ja" className="font-ja">
      {children}
    </span>
  ) : (
    children
  )
}

function Back({ release, word, read, onRead, onPick }: SleeveProps) {
  const { locale, t } = useTranslation()
  const { copyright, tracks } = pressingOf(release)
  const total = tracks.reduce((sum, track) => sum + track.seconds, 0)
  const released = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' })

  return (
    <div className="sleeve-print">
      <div className="flex items-baseline justify-between gap-[4cqi]">
        <p className="text-[7.2cqi] leading-none font-[520] tracking-[-0.02em]">{release.title}</p>
        <p className="text-[4cqi] whitespace-nowrap">{release.artist}</p>
      </div>
      <ol
        className={`mt-[4cqi] grow ${tracks.length > LONG ? 'text-[3.35cqi] leading-[4.75cqi]' : 'text-[4cqi] leading-[6cqi]'}`}
      >
        {tracks.map((track, index) => (
          <TrackLine
            key={track.name}
            track={track}
            number={index + 1}
            link={alsoOn(track, release)}
            hint={t.listening.alsoHere}
            onPick={onPick}
          />
        ))}
      </ol>
      <div className="grid grid-cols-[1fr_44%] items-end gap-[4cqi] font-mono text-[2.5cqi] leading-[1.5]">
        <p>
          {t.listening.total} {lengthOf(total)}
          <br />
          {released.format(new Date(release.released))}
          <br />
          {copyright}
        </p>
        <Barcode word={word} read={read} onRead={onRead} />
      </div>
    </div>
  )
}

interface TrackLineProps {
  readonly track: Track
  readonly number: number
  /** The place of the record of the shelf that carries it too. */
  readonly link: number | undefined
  readonly hint: string
  readonly onPick: (index: number) => void
}

function TrackLine({ track, number, link, hint, onPick }: TrackLineProps) {
  let name: ReactNode = <Name>{track.name}</Name>
  if (link !== undefined) {
    name = (
      <button
        type="button"
        title={hint}
        className="pencil-link cursor-pointer text-(--card)"
        data-written=""
        onClick={(event) => {
          event.stopPropagation()
          onPick(link)
        }}
      >
        {name}
      </button>
    )
  }
  return (
    <li className="flex items-baseline gap-[2cqi]">
      <span className="w-[4.4cqi] font-mono text-[2.6cqi] opacity-70">
        {String(number).padStart(2, '0')}
      </span>
      <span>{name}</span>
      <span aria-hidden="true" className="grow border-b border-dotted border-current opacity-30" />
      <span className="font-mono text-[2.8cqi]">{lengthOf(track.seconds)}</span>
    </li>
  )
}
