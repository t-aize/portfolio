/**
 * A paper plane that waits on the line over the addresses.
 *
 * It leaves when the address is copied, and it can be thrown by hand, in any direction. It goes
 * once around, leaves the page by the side with a dashed line behind it, and a new sheet folds
 * itself into the next one.
 *
 * Nothing depends on it: it is hidden from assistive technology, and it stays where it is for a
 * visitor who asked for less motion.
 */
import { animate, motion, type PanInfo, useMotionValue, useReducedMotion } from 'motion/react'
import { useId, useRef, useState } from 'react'

import { HEAVY } from '#/motion/springs'

import { AT_REST, type Flight, flight, NOSE, type Point, throwDirection } from './flight'

const FLIGHT_S = 2.3
const FOLD_S = 1.1

/** The same five corners all along: a sheet, half folded, then a plane seen from the side. */
const SHEET = 'M14 3L14 43 29 43 44 43 44 3Z'
const HALF = 'M9 4L17 42 30 37 48 35 35 9Z'
const PLANE = 'M4 5L21 43 31 29 53 21 28.5 13Z'

type Phase =
  { readonly name: 'rest' } | { readonly name: 'folding' } | ({ readonly name: 'flying' } & Flight)

/** The plane of a page, and the way to make it leave. */
export function usePaperPlane() {
  const calm = useReducedMotion() === true
  const box = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>({ name: 'rest' })

  return {
    box,
    phase,
    setPhase,
    fly: (direction: Point = AT_REST) => {
      const place = box.current?.getBoundingClientRect()
      if (calm || place === undefined || phase.name === 'flying') return
      const middle = place.left + place.width / 2
      setPhase({
        name: 'flying',
        ...flight({
          from: { x: place.width / 2, y: place.height / 2 },
          direction,
          room: { left: middle, right: document.documentElement.clientWidth - middle },
        }),
      })
    },
  }
}

interface PaperPlaneProps {
  readonly plane: ReturnType<typeof usePaperPlane>
}

export function PaperPlane({ plane: { box, phase, setPhase, fly } }: PaperPlaneProps) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const flying = phase.name === 'flying'

  const letGo = (_: unknown, { velocity }: PanInfo) => {
    const direction = throwDirection(velocity)
    if (direction !== undefined) {
      fly(direction)
      return
    }
    animate(x, 0, HEAVY)
    animate(y, 0, HEAVY)
  }

  return (
    <motion.div
      ref={box}
      aria-hidden="true"
      data-alive={flying ? '' : undefined}
      className={`absolute right-1 bottom-full z-20 h-[2.6rem] w-[3.3rem] touch-none select-none sm:right-6 ${
        flying ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing'
      }`}
      style={{ x, y }}
      drag={!flying}
      dragMomentum={false}
      onDragEnd={letGo}
      onTap={() => {
        fly()
      }}
    >
      {flying ? <Trail path={phase.path} /> : null}
      <motion.div
        key={phase.name}
        className="absolute inset-0"
        style={
          flying
            ? {
                offsetPath: `path("${phase.path}")`,
                offsetRotate: `auto ${phase.side === 'left' ? 180 - NOSE : NOSE}deg`,
              }
            : {}
        }
        {...(flying
          ? {
              initial: { offsetDistance: '0%' },
              animate: { offsetDistance: '100%' },
              transition: { duration: FLIGHT_S, ease: [0.3, 0.1, 0.65, 1] },
              onAnimationComplete: () => {
                x.jump(0)
                y.jump(0)
                setPhase({ name: 'folding' })
              },
            }
          : { whileHover: { y: -4, rotate: 5 }, transition: HEAVY })}
      >
        <Paper
          folding={phase.name === 'folding'}
          mirrored={flying && phase.side === 'right'}
          onFolded={() => {
            setPhase({ name: 'rest' })
          }}
        />
      </motion.div>
    </motion.div>
  )
}

interface PaperProps {
  readonly folding: boolean
  readonly mirrored: boolean
  readonly onFolded: () => void
}

function Paper({ folding, mirrored, onFolded }: PaperProps) {
  return (
    <svg
      viewBox="0 0 58 46"
      aria-hidden="true"
      className={`boils text-ink size-full overflow-visible ${mirrored ? '-scale-x-100' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {folding ? (
        <>
          <motion.path
            d={SHEET}
            fill="var(--paper)"
            initial={{ d: SHEET, opacity: 0 }}
            animate={{ d: [SHEET, SHEET, HALF, PLANE], opacity: [0, 1, 1, 1] }}
            transition={{ duration: FOLD_S, times: [0, 0.4, 0.68, 1] }}
            onAnimationComplete={onFolded}
          />
          <motion.path
            d="M20 13L37 12.5M20 20L38 19.5M20 27L31 26.5"
            stroke="var(--signal)"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
            transition={{ duration: FOLD_S * 0.62, times: [0, 0.65, 1] }}
          />
        </>
      ) : (
        <>
          <path d={PLANE} fill="var(--paper)" />
          <path d="M4 5L31 29 33.5 42 25.5 36" />
        </>
      )}
    </svg>
  )
}

/** The dashed line behind the plane: it is uncovered as the plane goes, then it fades. */
function Trail({ path }: { readonly path: string }) {
  const id = useId()
  return (
    <motion.svg
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      fill="none"
      strokeLinecap="round"
      initial={{ opacity: 0.9 }}
      animate={{ opacity: [0.9, 0.9, 0] }}
      transition={{ duration: FLIGHT_S, times: [0, 0.7, 1] }}
    >
      <mask id={id} maskUnits="userSpaceOnUse" x={-4000} y={-1500} width={8000} height={3000}>
        <motion.path
          d={path}
          stroke="#fff"
          strokeWidth={8}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: FLIGHT_S, ease: [0.3, 0.1, 0.65, 1] }}
        />
      </mask>
      <path
        d={path}
        mask={`url(#${id})`}
        stroke="var(--signal)"
        strokeWidth={2}
        strokeDasharray="2 9"
      />
    </motion.svg>
  )
}
