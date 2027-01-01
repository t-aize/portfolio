/**
 * ODM: a small network, and one failure told once.
 *
 * What the project taught: an alert must be confirmed, and a failure must be told once. The
 * drawing has to say it to someone who has never seen a network, so everything in it is a thing
 * and has a name: the tool that asks, the switches, and what is plugged into them. Under it, the
 * alerts are letters: what a tool that does not think would send, and what ODM sends.
 *
 * It opens on the failure, because most readers never touch a drawing: the idea is there without
 * a click. Plugging the switch back in, or unplugging another one, plays it from the start:
 * several questions have to be lost before anything is said.
 *
 * The network is invented. It looks like no real one.
 */
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { figures } from '#/content/figures'
import { boxPath, linePath, scribblePath } from '#/features/annotations/rough'
import { useLocale } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'
import { QUICK } from '#/motion/springs'

import { FigureFrame } from './figure'

type SwitchName = 'A' | 'B' | 'C'
type DeviceKind = 'computer' | 'printer' | 'phone' | 'camera' | 'wifi'

/** The network, in shares of the drawing: it is as wide as its column, whatever that is. */
const TOOL = { x: 50, y: 11 }
const SWITCH_Y = 47
const NETWORK: readonly {
  readonly name: SwitchName
  readonly x: number
  readonly devices: readonly DeviceKind[]
}[] = [
  { name: 'A', x: 16.5, devices: ['computer', 'printer', 'phone', 'wifi'] },
  { name: 'B', x: 50, devices: ['camera', 'computer', 'printer', 'wifi'] },
  { name: 'C', x: 83.5, devices: ['computer', 'phone', 'camera', 'computer'] },
]

const deviceAt = (x: number, index: number) => ({
  x: x + (index % 2 === 0 ? -7 : 7),
  y: index < 2 ? 70 : 90,
})

/**
 * The cables. They stop short of what they join, so nothing needs a ground to hide them. Those
 * of the second row go down between the names of the first one.
 */
const cableToSwitch = (x: number) => ({
  from: { x: TOOL.x + (x - TOOL.x) * 0.12, y: 19 },
  to: { x: x - (x - TOOL.x) * 0.12, y: 36.5 },
})

function cableToDevice(x: number, index: number, seed: number): string {
  const side = index % 2 === 0 ? -1 : 1
  if (index < 2) return linePath({ x: x + side * 2.5, y: 57.5 }, { x: x + side * 5, y: 63 }, seed)
  const bend = { x: x + side * 1.6, y: 78 }
  return `${linePath({ x: x + side, y: 57.5 }, bend, seed)} ${linePath(bend, { x: x + side * 4, y: 84 }, seed + 1)}`
}

/** Questions lost before a failure is announced: a number for the drawing, not a setting of ODM. */
const CONFIRMED = 3
const PING_MS = 750

/** Pencil drawings, on a sheet of 48 by 36. */
const DEVICE_PATHS: Readonly<Record<DeviceKind, string>> = {
  computer: 'M8 5.5L40.5 5 41 25.5 7.5 26.5 8 5M21 26.5L19 32M28 26L30 32M14 32.5L35.5 32',
  printer:
    'M14 13L14.5 3.5 34.5 4 34 13M7 13.5L41.5 12.5 41 27 34.5 27.5M14 27.5L7 27.5 7 13M14.5 21.5L34 21 35.5 33 13 33.5 14.5 21M36 17L37 17',
  phone: 'M16.5 3L32 3.5 31.5 33 16 32.5 16.5 2.5M22 28.5L26.5 28.5M21.5 6.5L27 6.5',
  camera: 'M6 9.5L31 6 34 19.5 8.5 23 6 9M34 11L40.5 8.5 42 18.5 35 16.5M19 22L18 31M10 31.5L25 31',
  wifi: 'M7.5 14Q24 0 40.5 13.5M13.5 20.5Q24 10.5 34.5 20M19 26.5Q24 21.5 29 26M23.7 32L24.4 32.2',
}

export function OdmFigure() {
  const locale = useLocale()
  const copy = figures[locale].odm
  const map = useRef<HTMLDivElement>(null)
  const visible = useInView(map)
  const calm = useReducedMotion() === true
  const [cut, setCut] = useState<SwitchName | undefined>('B')
  const [lost, setLost] = useState(CONFIRMED)
  const down = cut !== undefined && lost >= CONFIRMED
  const behind = NETWORK.find(({ name }) => name === cut)?.devices.length ?? 0

  useEffect(() => {
    if (cut === undefined || lost >= CONFIRMED) return undefined
    const timer = window.setTimeout(() => {
      setLost(lost + 1)
    }, PING_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [cut, lost])

  const press = (name: SwitchName) => {
    setLost(0)
    setCut(cut === name ? undefined : name)
  }

  const sentence =
    cut === undefined
      ? copy.calm
      : interpolateText(down ? copy.down : copy.losing, { name: cut, count: behind })

  return (
    <FigureFrame title={copy.title} hint={copy.hint}>
      <div ref={map} className="relative h-[25rem] sm:h-[29rem]">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full"
          fill="none"
          strokeLinecap="round"
        >
          {NETWORK.map(({ name, x, devices }, group) => (
            <g key={name}>
              <path
                d={linePath(cableToSwitch(x).from, cableToSwitch(x).to, group + 11)}
                stroke={name === cut ? 'var(--signal)' : 'var(--ink)'}
                strokeWidth={name === cut ? 2 : 1.75}
                strokeDasharray={name === cut ? '3 9' : undefined}
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={devices.map((_, index) => cableToDevice(x, index, group * 10 + index)).join(' ')}
                stroke="var(--ink-soft)"
                strokeWidth={1.25}
                opacity={name === cut ? 0.35 : 0.8}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>

        {visible && !calm
          ? NETWORK.map(({ name, x }, group) => (
              <Question key={name + String(name === cut)} x={x} lost={name === cut} rank={group} />
            ))
          : null}

        <p
          className="absolute flex -translate-1/2 flex-col items-center text-center"
          style={{ left: `${TOOL.x}%`, top: `${TOOL.y}%` }}
        >
          <svg
            viewBox="0 0 96 54"
            aria-hidden="true"
            className="block h-14 w-25 sm:h-16 sm:w-28"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={boxPath(4, 4, 88, 46, 8)} stroke="var(--ink)" strokeWidth={1.75} />
            <text
              x={48}
              y={24}
              textAnchor="middle"
              className="text-[17px] italic"
              fill="var(--ink)"
            >
              ODM
            </text>
            <path
              d="M12 38L34 37.5 39 30 45 44 51 34 54 38 84 37.5"
              stroke="var(--accent)"
              strokeWidth={1.75}
            />
          </svg>
        </p>
        <p
          className="text-ink-soft absolute hidden max-w-[15ch] leading-snug italic sm:block"
          style={{ left: `${TOOL.x + 11}%`, top: '1%' }}
        >
          {copy.asks}
        </p>

        {NETWORK.map(({ name, x, devices }, group) => {
          const isCut = name === cut
          return (
            <div key={name}>
              {devices.map((kind, index) => {
                const at = deviceAt(x, index)
                return (
                  <p
                    // Two devices of a switch can be of the same kind: their place tells them apart.
                    key={`${at.x} ${at.y}`}
                    className="absolute flex -translate-1/2 flex-col items-center"
                    style={{ left: `${at.x}%`, top: `${at.y}%` }}
                  >
                    <svg
                      viewBox="0 0 48 36"
                      aria-hidden="true"
                      className={`h-7 w-9 transition-opacity duration-(--dur-ha) sm:h-10 sm:w-13 ${
                        isCut ? 'opacity-35' : ''
                      }`}
                      fill="none"
                      stroke="var(--ink)"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={DEVICE_PATHS[kind]} />
                    </svg>
                    <span
                      className={`hidden text-sm leading-none transition-opacity duration-(--dur-ha) sm:block ${
                        isCut ? 'opacity-50' : ''
                      }`}
                    >
                      {copy.devices[kind]}
                    </span>
                  </p>
                )
              })}
              <button
                type="button"
                onClick={() => {
                  press(name)
                }}
                className="unplug absolute flex -translate-1/2 flex-col items-center px-2 pb-1"
                data-cut={isCut ? '' : undefined}
                style={{ left: `${x}%`, top: `${SWITCH_Y}%` }}
              >
                <SwitchBox seed={group + 3} down={isCut && down} />
                <span className="block text-sm leading-tight sm:text-base">
                  {interpolateText(copy.switch, { name })}
                </span>
                <span className="unplug-word block font-mono text-xs">
                  {isCut ? copy.plug : copy.unplug}
                </span>
              </button>
            </div>
          )
        })}
      </div>

      <output className="mt-8 block min-h-[2.6em] max-w-[34ch] text-2xl leading-snug lg:text-3xl lg:leading-snug">
        {sentence}
      </output>
      <dl className="mt-5 grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-lg leading-snug">
        <dt className="text-ink-soft">{copy.without}</dt>
        <dd>
          <Letters count={down ? behind + 1 : 0} none={copy.none} label={copy.alerts} />
        </dd>
        <dt>{copy.with}</dt>
        <dd>
          <Letters count={down ? 1 : 0} none={copy.none} label={copy.alerts} loud />
        </dd>
      </dl>
    </FigureFrame>
  )
}

interface QuestionProps {
  readonly x: number
  readonly lost: boolean
  readonly rank: number
}

/** The question that ODM keeps asking. It comes back with an answer, or it does not come back. */
function Question({ x, lost, rank }: QuestionProps) {
  const cable = cableToSwitch(x)
  const from = { left: `${cable.from.x}%`, top: `${cable.from.y}%` }
  const to = { left: `${cable.to.x}%`, top: `${cable.to.y}%` }
  return (
    <motion.span
      aria-hidden="true"
      className={`absolute -mt-1.5 -ml-1.5 size-3 rounded-full ${lost ? 'bg-signal' : 'bg-accent'}`}
      initial={{ ...from, opacity: 1 }}
      animate={
        lost
          ? { ...to, opacity: [1, 1, 0] }
          : { left: [from.left, to.left, from.left], top: [from.top, to.top, from.top] }
      }
      transition={
        lost
          ? { duration: PING_MS / 1000, repeat: Infinity }
          : { duration: 2.4, delay: rank * 0.5, repeat: Infinity, ease: 'easeInOut' }
      }
    />
  )
}

interface SwitchBoxProps {
  readonly seed: number
  readonly down: boolean
}

/** A switch: a box with a row of sockets. Crossed out once it is known to be down. */
function SwitchBox({ seed, down }: SwitchBoxProps) {
  return (
    <svg
      viewBox="0 0 92 34"
      aria-hidden="true"
      className="block h-8 w-22 sm:h-11 sm:w-30"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={boxPath(4, 6, 84, 22, seed)} />
      {[14, 28, 42, 56, 70].map((x, index) => (
        <path key={x} d={boxPath(x, 13, 8, 8, seed + index)} strokeWidth={1.25} />
      ))}
      {down ? (
        <motion.path
          d={scribblePath(8, 1, 76, 32, 11, seed)}
          stroke="var(--signal)"
          strokeWidth={2.5}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4 }}
        />
      ) : null}
    </svg>
  )
}

interface LettersProps {
  readonly count: number
  readonly none: string
  /** `{count}` */
  readonly label: Readonly<{ one: string; many: string }>
  readonly loud?: boolean
}

/** One letter per alert, so the difference is seen before it is read. */
function Letters({ count, none, label, loud = false }: LettersProps) {
  return (
    <span
      className={`flex min-h-8 flex-wrap items-center gap-x-1.5 gap-y-1 ${
        loud && count > 0 ? 'text-signal' : 'text-ink-soft'
      }`}
    >
      <AnimatePresence>
        {Array.from({ length: count }, (_, index) => index + 1).map((letter) => (
          <motion.svg
            key={letter}
            viewBox="0 0 42 30"
            aria-hidden="true"
            className="h-6 w-8.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ opacity: 0, y: -16, rotate: -14 }}
            animate={{ opacity: 1, y: 0, rotate: ((letter * 7) % 9) - 4 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ ...QUICK, delay: letter * 0.07 }}
          >
            <path d={`${boxPath(3, 4, 36, 22, letter)} M3.5 5Q14 15 21 17 29 14 38.5 4.5`} />
          </motion.svg>
        ))}
      </AnimatePresence>
      <span className={count === 0 ? '' : 'ml-1.5'}>
        {count === 0 ? none : interpolateText(count === 1 ? label.one : label.many, { count })}
      </span>
    </span>
  )
}
