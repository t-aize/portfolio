/**
 * The record of the cover: the catalogue, pressed on one flat disc.
 *
 * Each band of grooves is a project, the first on the outside, its title engraved along it. The
 * arm goes to the band that is pointed at, and the words under the disc say what it is.
 *
 * What a hand can do: turn the disc and throw it, press a band to open its project, press the
 * label to change side (the theme). On a touch screen a first press puts the arm on a band and
 * a second one opens it.
 *
 * All of it is an illustration of the list that follows on the page, so it is hidden from
 * assistive technology and from the keyboard; the sentence under it, with its link, is not.
 */
import { Link, useNavigate } from '@tanstack/react-router'
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'motion/react'
import { type PointerEvent, useEffect, useRef, useState } from 'react'

import { Ja } from '#/components/typography/ja'
import { projects, trackNumber } from '#/content/projects'
import { flipSide } from '#/features/side-flip/side-store'
import { trackParams } from '#/features/tracklist/track'
import { useTranslation } from '#/hooks/use-locale'
import { HEAVY } from '#/motion/springs'

import {
  ARM_AT_REST,
  ARM_LENGTH,
  armAngle,
  bandAt,
  bandRadius,
  bandWidth,
  CENTRE,
  circle,
  grooves,
  INNER,
  LABEL,
  OUTER,
  PIVOT,
  VIEW,
} from './geometry'
import { useSpin } from './spin'

const COUNT = projects.length

/** Titles start at different places around the disc, so they do not line up in a wedge. */
const TITLE_STEP = 61

export function Record() {
  const { locale, t } = useTranslation()
  const navigate = useNavigate()
  const frame = useRef<HTMLDivElement>(null)
  const disc = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(0)
  const project = projects[playing]

  const bandUnder = (event: PointerEvent<HTMLElement>) => {
    const box = frame.current?.getBoundingClientRect()
    if (box === undefined || box.width === 0) return undefined
    const x = event.clientX - box.left - box.width / 2
    const y = event.clientY - box.top - box.height / 2
    return bandAt((Math.hypot(x, y) / box.width) * VIEW, COUNT)
  }

  const { rotate, whole, handlers, setReading } = useSpin({
    frame,
    disc,
    onPress: (event) => {
      const band = bandUnder(event)
      if (band === 'label') {
        flipSide({ x: event.clientX, y: event.clientY })
        return
      }
      const pressed = band === undefined ? undefined : projects[band]
      if (band === undefined || pressed === undefined) return
      if (event.pointerType !== 'mouse' && band !== playing) {
        setPlaying(band)
        return
      }
      void navigate({
        to: '/{-$locale}/catalogue/$slug',
        params: trackParams(locale, pressed.slug),
      })
    },
  })

  if (project === undefined) return null

  return (
    <div>
      <div ref={frame} aria-hidden="true" className="record">
        <div className="record-shadow" />
        <motion.div
          ref={disc}
          className="record-disc"
          data-whole={whole ? '' : undefined}
          style={{ rotate }}
          {...handlers}
          onPointerMove={(event) => {
            handlers.onPointerMove(event)
            if (event.pointerType !== 'mouse' || event.buttons !== 0) return
            const band = bandUnder(event)
            if (typeof band === 'number') setPlaying(band)
            setReading(band !== undefined)
          }}
          onPointerLeave={() => {
            setReading(false)
          }}
        >
          <Disc playing={playing} />
          <div className="record-label">
            <span className="grid justify-items-center gap-[0.5em] text-[clamp(1.6rem,3.4vw,3.4rem)] leading-none">
              <Ja term="signature" className="font-semibold" />
              <span className="font-ja text-[0.36em]">
                <Ja term="sideA" className="side-b:hidden" />
                <Ja term="sideB" className="side-b:inline hidden" />
              </span>
            </span>
          </div>
        </motion.div>
        <div className="record-light" />
        <Arm playing={playing} />
      </div>

      <div className="mt-4 min-h-28 sm:pl-4 lg:mt-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={project.slug}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.08 } }}
            transition={{ duration: 0.22 }}
          >
            <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="small-print text-accent">
                {t.home.record.playing}, {trackNumber(playing)}
              </span>
              <Link
                to="/{-$locale}/catalogue/$slug"
                params={trackParams(locale, project.slug)}
                className="text-link text-2xl font-[450]"
              >
                {project.title}
              </Link>
            </p>
            <p className="mt-1 max-w-[48ch] leading-snug">{project.summary[locale]}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="text-ink-soft mt-1 text-base leading-snug italic sm:pl-4">
        {t.home.record.hint}
      </p>
    </div>
  )
}

/** The disc itself. It is drawn once: only the light of the band that plays changes. */
function Disc({ playing }: { readonly playing: number }) {
  return (
    <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className="absolute inset-0 size-full">
      <defs>
        <radialGradient id="vinyl">
          <stop offset="30%" stopColor="var(--vinyl)" />
          <stop offset="86%" stopColor="var(--vinyl)" />
          <stop offset="100%" stopColor="var(--vinyl-deep)" />
        </radialGradient>
        {projects.map((project, index) => (
          <path
            key={project.slug}
            id={`band-${project.slug}`}
            d={circle(bandRadius(index, COUNT) - 9)}
          />
        ))}
      </defs>
      <circle cx={CENTRE} cy={CENTRE} r={OUTER + 14} fill="url(#vinyl)" />

      {projects.map((project, index) => (
        <g key={project.slug} fill="none">
          <circle
            cx={CENTRE}
            cy={CENTRE}
            r={bandRadius(index, COUNT)}
            stroke="var(--vinyl-light)"
            strokeWidth={bandWidth(COUNT) - 5}
            className="ease-kyu transition-opacity duration-(--dur-kyu)"
            opacity={index === playing ? 0.92 : 0}
          />
          {grooves(index, COUNT).map((groove) => (
            <circle
              key={groove.radius}
              cx={CENTRE}
              cy={CENTRE}
              r={groove.radius}
              stroke="var(--vinyl-ink)"
              strokeWidth={groove.width}
              opacity={groove.opacity}
            />
          ))}
          {/* The silence between two tracks. */}
          <circle
            cx={CENTRE}
            cy={CENTRE}
            r={bandRadius(index, COUNT) - bandWidth(COUNT) / 2}
            stroke="var(--vinyl-deep)"
            strokeWidth={4}
          />
        </g>
      ))}

      {projects.map((project, index) => (
        <BandTitle
          key={project.slug}
          href={`#band-${project.slug}`}
          title={`${trackNumber(index)}  ${project.title}`}
          turn={index * TITLE_STEP}
          lit={index === playing}
        />
      ))}

      <circle cx={CENTRE} cy={CENTRE} r={INNER - 6} fill="var(--vinyl-deep)" opacity={0.55} />
      <circle cx={CENTRE} cy={CENTRE} r={LABEL + 4} fill="var(--vinyl-ink)" opacity={0.35} />
    </svg>
  )
}

interface BandTitleProps {
  readonly href: string
  readonly title: string
  readonly turn: number
  readonly lit: boolean
}

/** A title along its band, written twice, face to face, so one of the two is always near. */
function BandTitle({ href, title, turn, lit }: BandTitleProps) {
  return [0, 180].map((half) => (
    <text
      key={half}
      transform={`rotate(${turn + half} ${CENTRE} ${CENTRE})`}
      fill={lit ? 'var(--vinyl-ink)' : 'var(--vinyl-light)'}
      stroke={lit ? 'var(--vinyl-light)' : 'var(--vinyl)'}
      strokeWidth={9}
      paintOrder="stroke"
      className="ease-kyu font-serif text-[29px] font-[560] tracking-[0.04em] transition-[fill,stroke] duration-(--dur-kyu)"
    >
      <textPath href={href} startOffset="25%" textAnchor="middle">
        {title}
      </textPath>
    </text>
  ))
}

/** The arm: a spring with some weight, that goes from one band to the next. */
function Arm({ playing }: { readonly playing: number }) {
  const target = armAngle(bandRadius(playing, COUNT))
  const calm = useReducedMotion() === true
  const rotate = useSpring(target, HEAVY)
  const landed = useRef(false)

  useEffect(() => {
    if (calm) {
      rotate.jump(target)
      return
    }
    // On arrival the arm starts off the disc, and comes down on the first track.
    if (!landed.current && document.documentElement.dataset['arrival'] !== undefined) {
      rotate.jump(ARM_AT_REST)
    }
    landed.current = true
    rotate.set(target)
  }, [calm, rotate, target])

  return (
    <div className="text-ink pointer-events-none absolute inset-0">
      <motion.div
        className="absolute inset-0"
        style={{
          rotate,
          transformOrigin: `${(PIVOT.x / VIEW) * 100}% ${(PIVOT.y / VIEW) * 100}%`,
        }}
      >
        <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className="size-full overflow-visible">
          <g
            transform={`translate(${PIVOT.x} ${PIVOT.y})`}
            stroke="currentColor"
            fill="currentColor"
          >
            <line
              x1={0}
              y1={-66}
              x2={0}
              y2={ARM_LENGTH - 60}
              strokeWidth={9}
              strokeLinecap="round"
            />
            <line
              x1={-2}
              y1={-10}
              x2={-2}
              y2={ARM_LENGTH - 70}
              stroke="var(--paper)"
              strokeWidth={2}
              opacity={0.45}
            />
            <rect x={-19} y={-88} width={38} height={44} rx={6} stroke="none" />
            <path d={`M-13 ${ARM_LENGTH - 62} h26 l-4 62 h-18 z`} stroke="none" />
            <circle cx={0} cy={ARM_LENGTH - 7} r={5} fill="var(--signal)" stroke="none" />
          </g>
        </svg>
      </motion.div>
      <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className="absolute inset-0 size-full overflow-visible">
        <circle
          cx={PIVOT.x}
          cy={PIVOT.y}
          r={30}
          fill="var(--obi)"
          stroke="currentColor"
          strokeWidth={5}
        />
        <circle cx={PIVOT.x} cy={PIVOT.y} r={9} fill="var(--signal)" />
      </svg>
    </div>
  )
}
