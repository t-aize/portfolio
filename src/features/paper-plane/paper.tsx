/**
 * What is drawn of the paper plane: the paper itself, the line it leaves behind, and the edge of
 * the screen when it flies into it.
 */
import { motion } from 'motion/react'
import { useId } from 'react'

import { AT_REST, type Edge, type Point } from './flight'

/** The same five corners all along: a sheet, half folded, then a plane seen from the side. */
const SHEET = 'M14 3L14 43 29 43 44 43 44 3Z'
const HALF = 'M9 4L17 42 30 37 48 35 35 9Z'
const PLANE = 'M4 5L21 43 31 29 53 21 28.5 13Z'
const FOLD_S = 1.1

interface PaperProps {
  readonly state: 'folding' | 'flat' | 'crumpled'
  readonly onFolded: () => void
}

/**
 * The plane, on a sheet of 58 by 46. It is turned so that its nose points to the right and its
 * keel is below: what holds it then only has to give it an angle, and to turn it over.
 */
export function Paper({ state, onFolded }: PaperProps) {
  return (
    <svg
      viewBox="0 0 58 46"
      aria-hidden="true"
      className="boils text-ink size-full overflow-visible"
      style={{ transform: `scaleY(-1) rotate(${-AT_REST}deg)` }}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {state === 'folding' ? (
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
      ) : null}
      {state === 'flat' ? (
        <>
          <path d={PLANE} fill="var(--paper)" />
          <path d="M4 5L31 29 33.5 42 25.5 36" />
        </>
      ) : null}
      {state === 'crumpled' ? (
        <>
          <path
            d="M19 9L12 13 17 17 9 20 17 24 13 29 21 43 31 29 53 21 28.5 13Z"
            fill="var(--paper)"
          />
          <path d="M17 17L23 20 21 25 31 29 33.5 42 25.5 36" />
        </>
      ) : null}
    </svg>
  )
}

interface TrailProps {
  readonly path: string
  /** Of the flight, in seconds. */
  readonly duration: number
  readonly ease: 'linear' | readonly [number, number, number, number]
}

/** The dashed line behind the plane: it is uncovered as the plane goes, then it fades. */
export function Trail({ path, duration, ease }: TrailProps) {
  const id = useId()
  const total = duration + 0.5
  return (
    <motion.svg
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      fill="none"
      strokeLinecap="round"
      initial={{ opacity: 0.9 }}
      animate={{ opacity: [0.9, 0.9, 0] }}
      transition={{ duration: total, times: [0, (duration * 0.85) / total, 1] }}
    >
      <mask id={id} maskUnits="userSpaceOnUse" x={-9000} y={-6000} width={18_000} height={12_000}>
        <motion.path
          d={path}
          stroke="#fff"
          strokeWidth={8}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration, ease: ease === 'linear' ? ease : [...ease] }}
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

/** The turn that puts the inside of the page on the right of an edge. */
const INWARDS: Readonly<Record<Edge, number>> = { left: 0, top: 90, right: 180, bottom: -90 }

const STILL = 'M1 -78Q1 0 1 78'
const HIT = 'M1 -78Q34 0 1 78'
const BACK = 'M1 -78Q8 0 1 78'
const AGAIN = 'M1 -78Q20 0 1 78'

interface ImpactProps {
  /** Where the nose touched. */
  readonly at: Point
  readonly edge: Edge
  /** The plane is larger on a very large screen, and so is what it does. */
  readonly scale: number
}

/** The edge of the screen, which shakes like a string where it was hit, and a few sparks. */
export function Impact({ at, edge, scale }: ImpactProps) {
  return (
    <svg
      className="pointer-events-none absolute size-px overflow-visible"
      style={{ left: at.x, top: at.y }}
      fill="none"
      strokeLinecap="round"
    >
      <g transform={`rotate(${INWARDS[edge]}) scale(${scale.toFixed(2)})`}>
        <motion.path
          d={STILL}
          stroke="var(--accent)"
          strokeWidth={2.5}
          initial={{ d: STILL, opacity: 1 }}
          animate={{ d: [STILL, HIT, BACK, AGAIN, STILL], opacity: [1, 1, 1, 1, 0] }}
          transition={{ duration: 0.75, times: [0, 0.12, 0.34, 0.56, 1] }}
        />
        <motion.path
          d="M14 -26L30 -50M20 -14L48 -27M22 1L56 -1M20 15L46 30M13 27L27 52"
          stroke="var(--signal)"
          strokeWidth={2.5}
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: 1, opacity: [1, 1, 0] }}
          transition={{
            pathLength: { duration: 0.16 },
            opacity: { duration: 0.55, times: [0, 0.5, 1] },
          }}
        />
      </g>
    </svg>
  )
}
