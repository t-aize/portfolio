/**
 * Wyck: a chart that is alive, and a stop to move.
 *
 * It shows where the project began: the sum its author did by hand before every position. The
 * stop is a native slider stood up along the prices, so it works with a mouse, a finger and the
 * arrow keys. The last candle keeps trading while the chart is on screen.
 */
import { motion, useInView, useReducedMotion } from 'motion/react'
import { type PointerEvent, useEffect, useRef, useState } from 'react'

import { figures } from '#/content/figures'
import { boxPath, hatchPath, linePath, scribblePath } from '#/features/annotations/rough'
import { useLocale } from '#/hooks/use-locale'

import { FigureFrame } from './figure'
import { type Candle, market, positionFor, trade } from './market'

const COUNT = 44
const CANDLES = market(COUNT, 20)
const ENTRY = CANDLES.at(-4)?.close ?? 100
const RISK = 100

const WIDTH = 720
const HEIGHT = 340
/** Room for the prices, on the right. */
const AXIS = 72
const STEP = (WIDTH - AXIS) / COUNT
const BODY = STEP - 4

const LOW = Math.floor(Math.min(...CANDLES.map((candle) => candle.low))) - 1
const HIGH = Math.ceil(Math.max(...CANDLES.map((candle) => candle.high))) + 1
const LEVELS = [0.2, 0.4, 0.6, 0.8].map((share) => Math.round(LOW + (HIGH - LOW) * share))

const TICK_MS = 700
const SEED = 41

const yOf = (price: number) => ((HIGH - price) / (HIGH - LOW)) * HEIGHT
const xOf = (index: number) => index * STEP + STEP / 2

/** A line across the chart, nearly straight. */
const across = (y: number) => {
  const middle = (WIDTH - AXIS) * 0.45
  return `M0 ${y} Q${middle / 2} ${y - 2.5} ${middle} ${y + 1} T${WIDTH - AXIS} ${y}`
}
const ENTRY_LINE = across(yOf(ENTRY))
const STOP_LINE = across(0)

/** A price as a share of the height, for what is placed over the drawing. */
const share = (price: number) => `${((HIGH - price) / (HIGH - LOW)) * 100}%`

export function WyckFigure() {
  const locale = useLocale()
  const copy = figures[locale].wyck
  const chart = useRef<HTMLDivElement>(null)
  const visible = useInView(chart)
  const calm = useReducedMotion() === true
  const [last, setLast] = useState(CANDLES.at(-1))
  const [stop, setStop] = useState(Math.round((ENTRY - 1.6) * 20) / 20)
  const [pointed, setPointed] = useState<{ readonly index: number; readonly price: number }>()

  useEffect(() => {
    if (!visible || calm) return undefined
    const timer = window.setInterval(() => {
      setLast((candle) => {
        if (candle === undefined) return candle
        const pull = (candle.open - candle.close) * 0.12
        return trade(candle, candle.close + pull + (Math.random() - 0.5) * 0.5)
      })
    }, TICK_MS)
    return () => {
      window.clearInterval(timer)
    }
  }, [visible, calm])

  const candles = last === undefined ? CANDLES : [...CANDLES.slice(0, -1), last]
  const position = positionFor(ENTRY, stop, RISK)
  const price = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  const point = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * WIDTH
    const y = (event.clientY - box.top) / box.height
    if (x > WIDTH - AXIS) {
      setPointed(undefined)
      return
    }
    setPointed({
      index: Math.min(Math.max(Math.floor(x / STEP), 0), COUNT - 1),
      price: HIGH - y * (HIGH - LOW),
    })
  }

  return (
    <FigureFrame title={copy.title} hint={copy.hint}>
      <motion.div
        ref={chart}
        onPointerMove={point}
        onPointerLeave={() => {
          setPointed(undefined)
        }}
        className="relative h-64 cursor-crosshair sm:h-80 lg:h-[26rem]"
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full"
        >
          {/* What is at stake, between the price paid and the stop. */}
          <path
            d={hatchPath(
              xOf(COUNT - 4),
              Math.min(yOf(ENTRY), yOf(stop)),
              WIDTH - AXIS - xOf(COUNT - 4),
              Math.abs(yOf(ENTRY) - yOf(stop)),
              5,
              SEED,
            )}
            fill="none"
            stroke="var(--signal)"
            opacity={0.55}
            vectorEffect="non-scaling-stroke"
          />
          {candles.map((candle, index) => (
            <CandleMark key={xOf(index)} index={index} {...candle} />
          ))}
          <path
            d={ENTRY_LINE}
            fill="none"
            stroke="var(--ink)"
            strokeDasharray="2 6"
            strokeWidth={1.5}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <g transform={`translate(0 ${yOf(stop)})`}>
            <path
              d={STOP_LINE}
              fill="none"
              stroke="var(--signal)"
              strokeWidth={2.25}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
          {pointed === undefined ? null : (
            <g stroke="var(--ink-soft)" strokeDasharray="3 3">
              <line
                x1={xOf(pointed.index)}
                x2={xOf(pointed.index)}
                y1={0}
                y2={HEIGHT}
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={0}
                x2={WIDTH - AXIS}
                y1={yOf(pointed.price)}
                y2={yOf(pointed.price)}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          )}
        </svg>

        <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[10%] font-mono text-xs">
          {Math.abs(ENTRY - stop) > 0.6 ? (
            <span
              className="text-ink absolute right-3 hidden -translate-y-1/2 font-serif text-base italic sm:block"
              style={{ top: share(ENTRY) }}
            >
              {copy.entry}
            </span>
          ) : null}
          {LEVELS.filter(
            (level) => Math.abs(level - stop) > 0.6 && Math.abs(level - ENTRY) > 0.6,
          ).map((level) => (
            <span
              key={level}
              className="text-ink-soft absolute right-3 -translate-y-1/2 tabular-nums"
              style={{ top: share(level) }}
            >
              {level}
            </span>
          ))}
        </div>
        {pointed === undefined ? null : (
          <span
            aria-hidden="true"
            className="bg-paper text-ink pointer-events-none absolute right-1 z-10 -translate-y-1/2 px-2 py-1 font-mono text-xs tabular-nums"
            style={{ top: share(pointed.price) }}
          >
            {price.format(pointed.price)}
          </span>
        )}

        <input
          type="range"
          aria-label={copy.stop}
          className="stop-slider"
          min={LOW + 0.5}
          max={HIGH - 0.5}
          step={0.05}
          value={stop}
          onChange={(event) => {
            setStop(event.currentTarget.valueAsNumber)
          }}
        />
        <span
          aria-hidden="true"
          className="stop-tag bg-signal text-paper pointer-events-none absolute right-1 z-10 flex -translate-y-1/2 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-xs font-semibold tabular-nums"
          style={{ top: share(stop) }}
        >
          <Grip />
          {price.format(stop)}
        </span>
      </motion.div>

      <p className="mt-6 grid w-fit grid-cols-[auto_auto_auto_auto_auto] gap-x-3 sm:gap-x-6">
        <Term value={String(RISK)} label={copy.risk} />
        <Sign>÷</Sign>
        <Term value={price.format(position.distance)} label={copy.distance} />
        <Sign>=</Sign>
        <Term
          value={price.format(position.size)}
          label={position.side === 'long' ? copy.buy : copy.sell}
          strong
        />
      </p>
    </FigureFrame>
  )
}

interface CandleMarkProps extends Candle {
  readonly index: number
}

/** A candle in pencil: scribbled over when the price rose, only an outline when it fell. */
function CandleMark({ index, open, high, low, close }: CandleMarkProps) {
  const rose = close >= open
  const x = xOf(index)
  const top = yOf(Math.max(open, close))
  const bottom = Math.max(yOf(Math.min(open, close)), top + 2)
  const seed = SEED + index
  return (
    <g
      stroke={rose ? 'var(--accent)' : 'var(--ink-soft)'}
      strokeWidth={1.4}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      <path
        d={`${linePath({ x, y: yOf(high) }, { x, y: top }, seed)} ${linePath({ x, y: bottom }, { x, y: yOf(low) }, seed + 1)}`}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={boxPath(x - BODY / 2, top, BODY, bottom - top, seed)}
        vectorEffect="non-scaling-stroke"
      />
      {rose ? (
        <path
          d={scribblePath(x - BODY / 2, top, BODY, bottom - top, 3.4, seed)}
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </g>
  )
}

/** Two small arrows: this can be dragged up and down. */
function Grip() {
  return (
    <svg viewBox="0 0 8 12" className="h-3 w-2" fill="currentColor">
      <path d="M4 0l4 5H0zM4 12L0 7h8z" />
    </svg>
  )
}

interface TermProps {
  readonly value: string
  readonly label: string
  readonly strong?: boolean
}

/** A number of the sum, with what it is written under it. */
function Term({ value, label, strong = false }: TermProps) {
  return (
    <span className="flex flex-col">
      <span
        className={`text-[clamp(1.75rem,1.1rem+2.9vw,4.25rem)] leading-none tabular-nums ${
          strong ? 'text-accent' : ''
        }`}
      >
        {value}
      </span>{' '}
      <span className="text-ink-soft mt-2 max-w-[14ch] leading-tight italic sm:text-lg sm:leading-tight">
        {label}
      </span>
    </span>
  )
}

function Sign({ children }: { readonly children: string }) {
  return (
    <span className="text-ink-soft text-[clamp(1.75rem,1.1rem+2.9vw,4.25rem)] leading-none">
      {children}
    </span>
  )
}
