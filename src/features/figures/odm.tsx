/**
 * ODM: a small network, and one failure.
 *
 * What the project taught: an alert must be confirmed, and a failure must be told once. Cut a
 * switch, and three pings have to be lost before anything is said; then the switch raises one
 * alert, and the devices behind it, which cannot answer either, raise none.
 *
 * The network is invented. It looks like no real one.
 */
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { figures } from '#/content/figures'
import { circlePath, linePath } from '#/features/annotations/rough'
import { useLocale } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'

import { FigureFrame } from './figure'

const WIDTH = 720
const HEIGHT = 340
const SERVER = { x: WIDTH / 2, y: 44 }
const SWITCHES = ['A', 'B', 'C'] as const
const DEVICES = 8
/** Pings lost before a failure is announced. */
const CONFIRMED = 3
const PING_MS = 650

type SwitchName = (typeof SWITCHES)[number]

const switchAt = (index: number) => ({ x: 130 + index * 230, y: 162 })
const deviceAt = (group: number, index: number) => ({
  x: switchAt(group).x + ((index % 4) - 1.5) * 48,
  y: 252 + Math.floor(index / 4) * 44,
})

export function OdmFigure() {
  const locale = useLocale()
  const copy = figures[locale].odm
  const map = useRef<HTMLDivElement>(null)
  const visible = useInView(map)
  const calm = useReducedMotion() === true
  const [cut, setCut] = useState<SwitchName>()
  const [lost, setLost] = useState(0)
  const down = cut !== undefined && lost >= CONFIRMED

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
      : interpolateText(down ? copy.down : copy.losing, { name: cut, lost, count: DEVICES })

  return (
    <FigureFrame title={copy.title} hint={copy.hint}>
      <div ref={map} className="relative">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="block w-full">
          {SWITCHES.map((name, group) => (
            <Branch
              key={name}
              group={group}
              cut={name === cut}
              down={name === cut && down}
              pinging={visible && !calm}
            />
          ))}
          <ellipse cx={SERVER.x} cy={SERVER.y} rx={44} ry={24} fill="var(--paper)" />
          <path
            d={circlePath(66, 40, 5)}
            transform={`translate(${SERVER.x - 33} ${SERVER.y - 21})`}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <text
            x={SERVER.x}
            y={SERVER.y + 6}
            textAnchor="middle"
            fill="var(--ink)"
            className="text-[20px] italic"
          >
            {copy.server}
          </text>
        </svg>
        {SWITCHES.map((name, group) => {
          const at = switchAt(group)
          const isCut = name === cut
          return (
            <button
              key={name}
              type="button"
              aria-pressed={isCut}
              aria-label={interpolateText(isCut ? copy.restore : copy.cut, { name })}
              onClick={() => {
                press(name)
              }}
              className="switch absolute flex h-9 -translate-x-1/2 -translate-y-1/2 items-center gap-2 px-3 font-mono text-xs sm:h-10 sm:text-sm"
              style={{ left: `${(at.x / WIDTH) * 100}%`, top: `${(at.y / HEIGHT) * 100}%` }}
            >
              <PowerIcon />
              {name}
            </button>
          )
        })}
      </div>

      <output
        className={`mt-3 block min-h-[2.8em] max-w-[34ch] text-2xl leading-snug lg:text-3xl lg:leading-snug ${
          down ? 'text-signal' : ''
        }`}
      >
        {sentence}
      </output>
    </FigureFrame>
  )
}

interface BranchProps {
  readonly group: number
  readonly cut: boolean
  readonly down: boolean
  readonly pinging: boolean
}

/** A switch and the devices behind it, with the pings that go to them. */
function Branch({ group, cut, down, pinging }: BranchProps) {
  const at = switchAt(group)
  const devices = Array.from({ length: DEVICES }, (_, index) => deviceAt(group, index))
  const seed = group * 20 + 3

  return (
    <g strokeLinecap="round" fill="none">
      <path
        d={linePath(SERVER, at, seed)}
        stroke={down ? 'var(--signal)' : 'var(--ink)'}
        strokeWidth={1.75}
        strokeDasharray={cut ? '3 8' : undefined}
      />
      {devices.map((device, index) => (
        <g key={device.x + device.y * WIDTH} opacity={cut ? 0.4 : 1}>
          <path d={linePath(at, device, seed + index)} stroke="var(--ink-soft)" opacity={0.5} />
          <circle cx={device.x} cy={device.y} r={9} fill="var(--paper)" />
          <path
            d={circlePath(10, 15, seed + index)}
            transform={`translate(${device.x - 5} ${device.y - 8})`}
            stroke={cut ? 'var(--ink-soft)' : 'var(--accent)'}
            strokeWidth={1.5}
          />
          <motion.circle
            cx={device.x}
            cy={device.y}
            r={3}
            fill={cut ? 'none' : 'var(--accent)'}
            animate={pinging && !cut ? { opacity: [1, 0.15, 1] } : { opacity: 1 }}
            transition={
              pinging && !cut
                ? { duration: 1.6, delay: group * 0.4 + index * 0.13, repeat: Infinity }
                : { duration: 0.2 }
            }
          />
        </g>
      ))}
      {pinging ? (
        <motion.circle
          key={cut ? 'lost' : 'answered'}
          r={4.5}
          fill={cut ? 'var(--signal)' : 'var(--accent)'}
          initial={{ cx: SERVER.x, cy: SERVER.y, opacity: 1 }}
          animate={
            cut
              ? { cx: at.x, cy: at.y, opacity: [1, 1, 0] }
              : { cx: [SERVER.x, at.x, SERVER.x], cy: [SERVER.y, at.y, SERVER.y] }
          }
          transition={
            cut
              ? { duration: PING_MS / 1000, repeat: Infinity }
              : { duration: 2.1, delay: group * 0.5, repeat: Infinity, ease: 'easeInOut' }
          }
        />
      ) : null}
    </g>
  )
}

function PowerIcon() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="size-3"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
    >
      <path d="M6 1v5M3 2.7a4.5 4.5 0 1 0 6 0" />
    </svg>
  )
}
