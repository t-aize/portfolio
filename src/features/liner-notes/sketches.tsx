/**
 * The drawings that stand on the line of the background, one per moment.
 *
 * At rest each one is a still drawing. When it is alive (pointed at, touched, or slid along the
 * line), something happens in it, and that something has a consequence: the cable goes in, then
 * the computer smiles; the plug comes down, then the sockets light up one after the other.
 *
 * They are decoration: everything they say is written under them. Each is drawn on a sheet of
 * 120 by 72, and stands on its bottom edge.
 */
import { motion } from 'motion/react'
import type { ReactNode, SVGProps } from 'react'

import { boxPath, scribblePath } from '#/features/annotations/rough'
import { HEAVY, QUICK } from '#/motion/springs'

interface SketchProps {
  readonly alive: boolean
}

/** One line of a drawing. Its length counts as 1, so that all are drawn in the same time. */
function Line(props: SVGProps<SVGPathElement> & { readonly d: string }) {
  return <path pathLength={1} {...props} />
}

/** A wheel, or anything that turns on itself. */
const box = { transformBox: 'fill-box', transformOrigin: 'center' } as const
const foot = { transformBox: 'fill-box', transformOrigin: '50% 100%' } as const

const UNPLUGGED = 'M63 38 Q73 42 70 54 Q68 64 73 64.5'
const PLUGGED = 'M63 38 Q71 39 71 45 Q71 51 78 51'

/** The town hall: a computer that does not work, because of a cable. */
function Computer({ alive }: SketchProps) {
  return (
    <>
      <motion.g
        style={foot}
        animate={{ rotate: alive ? [0, -3, 3, -1.5, 0] : 0 }}
        transition={{ duration: 0.45, delay: alive ? 0.28 : 0 }}
      >
        <Line d={boxPath(8, 12, 55, 40, 4)} />
        <Line d="M30 52L28 69M41 52L43 69M20 70L51 69.5" />
        <motion.g animate={{ opacity: alive ? 0 : 1 }} transition={{ duration: 0.1, delay: 0.3 }}>
          <Line
            d="M15 34L22 25 27 41 34 27 40 39 46 29 55 35"
            stroke="var(--signal)"
            strokeWidth={1.5}
          />
        </motion.g>
        <motion.g
          initial={false}
          animate={{ opacity: alive ? 1 : 0 }}
          transition={{ duration: 0.1, delay: alive ? 0.45 : 0 }}
          stroke="var(--accent)"
          strokeWidth={2.25}
        >
          <path d="M28 25L28.2 28M43 25L43.2 28" />
          <motion.path
            d="M26 36Q36 45 45 35.5"
            initial={false}
            animate={{ pathLength: alive ? 1 : 0 }}
            transition={{ duration: 0.3, delay: alive ? 0.5 : 0 }}
          />
        </motion.g>
      </motion.g>
      <Line d={boxPath(90, 24, 21, 46, 9)} />
      <Line d="M95 31L106 30.5M95 36L106 35.5" strokeWidth={1.25} />
      <motion.path
        d={UNPLUGGED}
        initial={false}
        animate={{ d: alive ? PLUGGED : UNPLUGGED }}
        transition={QUICK}
      />
      <motion.path
        d="M78 47.5L78 54.5 85 54.5 85 47.5ZM85 49.5L89 49.5M85 52.5L89 52.5"
        fill="var(--paper)"
        initial={false}
        animate={alive ? { x: 0, y: 0, rotate: 0 } : { x: -5, y: 13, rotate: 9 }}
        transition={QUICK}
      />
    </>
  )
}

/** Nyxo: a bot that was put to sleep, and wakes up when someone comes. */
function Bot({ alive }: SketchProps) {
  return (
    <>
      <motion.g style={foot} animate={{ y: alive ? [0, -5, 0] : 0 }} transition={{ duration: 0.4 }}>
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          animate={{ rotate: alive ? [0, 16, -14, 8, 0] : 8 }}
          transition={{ duration: 0.7 }}
        >
          <Line d="M50 21Q51 15 50 9" />
          <motion.circle
            cx={50}
            cy={6.5}
            r={3.4}
            initial={false}
            animate={{ fill: alive ? 'var(--signal)' : 'var(--paper)' }}
            transition={{ duration: 0.15, delay: 0.1 }}
          />
        </motion.g>
        <Line d={boxPath(24, 21, 52, 32, 6)} />
        <Line d="M24 33L18 33 18 42 24 42M76 33L82 33 82 42 76 42" />
        <Line d="M38 53L37 69 31 69.5M62 53L63 69 69 69.5" />
        {alive ? (
          <motion.g
            style={box}
            animate={{ scaleY: [1, 1, 0.1, 1, 1, 0.1, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            fill="currentColor"
          >
            <circle cx={40} cy={35} r={2.6} />
            <circle cx={60} cy={35} r={2.6} />
          </motion.g>
        ) : (
          <path d="M35.5 35Q40 39 44.5 35M55.5 35Q60 39 64.5 35" />
        )}
        <motion.path
          d="M43 44.5Q50 45 57 44.5"
          initial={false}
          animate={{ d: alive ? 'M43 43.5Q50 50 57 43.5' : 'M43 44.5Q50 45 57 44.5' }}
          transition={QUICK}
        />
      </motion.g>
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: '0% 100%' }}
        initial={false}
        animate={alive ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
        transition={alive ? { ...QUICK, delay: 0.25 } : { duration: 0.12 }}
        stroke="var(--accent)"
      >
        <path d="M88 5L115 4 115.5 23 98 23.5 91 30 92 23.5 87.5 23Z" />
        <path d="M98 9.5L93.5 14 98 18.5M105 9.5L109.5 14 105 18.5" />
      </motion.g>
      <motion.path
        d="M88 21L93 21 88 27 93.5 27M96 9L103 9 96 17 103.5 17"
        strokeWidth={1.5}
        initial={false}
        animate={{ opacity: alive ? 0 : 0.7 }}
        transition={{ duration: 0.15 }}
      />
    </>
  )
}

const WHEELS = [27, 43, 81, 95] as const

/** Alstom builds trains. This one leaves on one side and comes back by the other. */
function Train({ alive }: SketchProps) {
  return (
    <>
      <motion.path
        d="M4 33L-26 33M0 45L-36 45M4 57L-22 57"
        strokeWidth={1.25}
        initial={false}
        animate={alive ? { x: [0, 150, 150], opacity: [0, 0.8, 0] } : { opacity: 0 }}
        transition={{ duration: 0.8, ease: 'easeIn' }}
      />
      <motion.g
        animate={alive ? { x: [0, -5, 135, -135, 0] } : { x: 0 }}
        transition={
          alive
            ? {
                duration: 1.9,
                times: [0, 0.12, 0.45, 0.4501, 1],
                ease: ['easeOut', 'easeIn', 'linear', 'easeOut'],
                repeat: Infinity,
                repeatDelay: 0.7,
              }
            : HEAVY
        }
      >
        <Line d="M6 62L6.5 30Q7 25 12 25L70 24.5Q92 26 111 53 115 62 107 62.5L6 62" />
        <Line d="M75 31.5Q86 33.5 94 42.5L76 42.5Z" />
        <Line d={`${boxPath(14, 32, 12, 10, 3)} ${boxPath(33, 32, 12, 10, 5)}`} />
        <Line d={boxPath(53, 32, 12, 10, 8)} />
        <Line d="M7 51Q60 49.5 107 51" stroke="var(--signal)" strokeWidth={2.25} />
        {WHEELS.map((x) => (
          <motion.g
            key={x}
            style={box}
            animate={{ rotate: alive ? 360 : 0 }}
            transition={alive ? { duration: 0.5, repeat: Infinity, ease: 'linear' } : HEAVY}
          >
            <circle cx={x} cy={64.5} r={5} fill="var(--paper)" />
            <path d={`M${x - 3} 64.5L${x + 3} 64.5`} strokeWidth={1.25} />
          </motion.g>
        ))}
      </motion.g>
    </>
  )
}

const SOCKETS = [20, 35, 50, 65, 80] as const
/** The order in which they light up: from the one that has just been plugged in. */
const DISTANCE = [2, 1, 0, 1, 2] as const

/** The rebuild of ODM: a cable comes down, and the switch comes to life around it. */
function Network({ alive }: SketchProps) {
  return (
    <>
      <Line d={boxPath(10, 42, 98, 27, 12)} />
      {SOCKETS.map((x, index) => (
        <g key={x}>
          <Line d={boxPath(x, 50, 10, 11, index + 20)} strokeWidth={1.5} />
          <motion.path
            d={scribblePath(x + 1.5, 51, 7, 9, 2.4, index + 3)}
            stroke="var(--accent)"
            strokeWidth={2}
            initial={false}
            animate={{ pathLength: alive ? 1 : 0, opacity: alive ? 1 : 0 }}
            transition={{ duration: 0.2, delay: alive ? 0.3 + (DISTANCE[index] ?? 0) * 0.13 : 0 }}
          />
        </g>
      ))}
      <motion.circle
        cx={100}
        cy={55}
        r={2.4}
        stroke="none"
        fill="var(--signal)"
        animate={{ opacity: alive ? [0.2, 1, 0.2] : 0.25 }}
        transition={alive ? { duration: 0.6, repeat: Infinity, delay: 0.3 } : { duration: 0.2 }}
      />
      <motion.g
        initial={false}
        animate={alive ? { y: 13, rotate: 0 } : { y: 0, rotate: -7 }}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}
        transition={QUICK}
      >
        <path d="M55 -16Q51 -4 55 6 58 13 55 20" />
        <path d="M50 20L60 20 60.5 32 49.5 32ZM53 32L53 37M57 32L57 37" fill="var(--paper)" />
      </motion.g>
      <motion.path
        d="M72 24Q79 17 72 10M79 29Q90 17 79 5"
        stroke="var(--accent)"
        initial={false}
        animate={alive ? { opacity: [0, 1, 0], x: [0, 5] } : { opacity: 0 }}
        transition={alive ? { duration: 0.9, repeat: Infinity, delay: 0.6 } : { duration: 0.1 }}
      />
      <motion.path
        d="M38 24Q31 17 38 10M31 29Q20 17 31 5"
        stroke="var(--accent)"
        initial={false}
        animate={alive ? { opacity: [0, 1, 0], x: [0, -5] } : { opacity: 0 }}
        transition={alive ? { duration: 0.9, repeat: Infinity, delay: 0.6 } : { duration: 0.1 }}
      />
    </>
  )
}

/** Top and height of each candle, and how far it goes when the market opens. */
const CANDLES = [
  { x: 12, y: 34, height: 18, move: -9 },
  { x: 33, y: 22, height: 22, move: 10 },
  { x: 54, y: 30, height: 15, move: -13 },
  { x: 75, y: 18, height: 24, move: 7 },
  { x: 96, y: 26, height: 20, move: -6 },
] as const

/** Wyck: the candles of a chart. The last one is not there yet, like the moment it stands for. */
function Candles({ alive }: SketchProps) {
  return (
    <>
      {CANDLES.map(({ x, y, height, move }, index) => {
        const next = index === CANDLES.length - 1
        return (
          <motion.g
            key={x}
            animate={{ y: alive ? [0, move, move * -0.6, 0] : 0 }}
            transition={
              alive
                ? { duration: 1.7, delay: index * 0.12, repeat: Infinity, ease: 'easeInOut' }
                : HEAVY
            }
            stroke={index % 2 === 0 ? 'var(--accent)' : 'currentColor'}
          >
            <Line
              d={`M${x + 6} ${y - 9}L${x + 6.4} ${y}M${x + 6} ${y + height}L${x + 5.7} ${y + height + 9}`}
            />
            <path
              d={boxPath(x, y, 12, height, index + 31)}
              strokeDasharray={next && !alive ? '3 4' : undefined}
            />
            {next ? (
              <motion.path
                d={scribblePath(x + 1, y + 1, 10, height - 2, 3.6, 7)}
                strokeWidth={1.5}
                initial={false}
                animate={{ pathLength: alive ? 1 : 0, opacity: alive ? 1 : 0 }}
                transition={{ duration: 0.5, delay: alive ? 0.35 : 0 }}
              />
            ) : null}
            {index === 0 || index === 2 ? (
              <Line d={scribblePath(x + 1, y + 1, 10, height - 2, 3.6, index)} strokeWidth={1.5} />
            ) : null}
          </motion.g>
        )
      })}
      <Line d="M4 69.5Q60 68 116 69.5" stroke="var(--signal)" />
    </>
  )
}

const SKETCHES: Readonly<Record<string, (props: SketchProps) => ReactNode>> = {
  'town-hall': Computer,
  nyxo: Bot,
  alstom: Train,
  'alstom-again': Network,
  freelance: Candles,
}

interface SketchFrameProps extends SketchProps {
  /** The moment it stands for: an id of `path` in `content/profile.ts`. */
  readonly id: string
}

export function Sketch({ id, alive }: SketchFrameProps) {
  const Drawing = SKETCHES[id]
  if (Drawing === undefined) return null
  return (
    <svg
      viewBox="0 0 120 72"
      className={`sketch boils block h-full w-auto ${id === 'alstom' ? 'sketch-passing' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Drawing alive={alive} />
    </svg>
  )
}
