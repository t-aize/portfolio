/**
 * All4sport: an order that moves from hand to hand.
 *
 * Every step is entered by the role that owns it, which is the rule the project was built on.
 * The order is a thing that can be picked up: put it down on the next step and that step wakes
 * up, skip one and it comes back, and the page says whose turn it is. It changes on the way,
 * from a sheet of paper to a ball out of its box.
 *
 * The button does the same without dragging anything. It is what a keyboard and a screen reader
 * use, so the drawing itself is hidden from them.
 *
 * The figure is also shown small, next to the catalogue: its shape follows the room it has and
 * not the size of the screen. The steps are columns when there is room, and rows otherwise.
 */
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'

import { figures } from '#/content/figures'
import { boxPath, circlePath } from '#/features/annotations/rough'
import { useLocale } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'
import { HEAVY, INSTANT } from '#/motion/springs'

import { FigureFrame } from './figure'
import { PARCELS, PLACES } from './order-drawings'

/** A step takes the order when it is let go this close to it, in pixels. */
const REACH = 28

type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>

/** The step on which the middle of the parcel is, if there is one. */
export function stepUnder(steps: readonly Box[], parcel: Box): number | undefined {
  const x = (parcel.left + parcel.right) / 2
  const y = (parcel.top + parcel.bottom) / 2
  const found = steps.findIndex(
    (step) =>
      x >= step.left && x <= step.right && y >= step.top - REACH && y <= step.bottom + REACH,
  )
  return found === -1 ? undefined : found
}

export function OrderFigure() {
  const locale = useLocale()
  const copy = figures[locale].all4sport
  const calm = useReducedMotion() === true
  /** The step it is on, and where it was on the screen when it left the one before. */
  const [{ step, from }, setOrder] = useState<{ step: number; from?: DOMRect | undefined }>({
    step: 1,
  })
  /** The step under the parcel while it is carried. */
  const [over, setOver] = useState<number | undefined>(undefined)
  const [carried, setCarried] = useState(false)
  const [refused, setRefused] = useState(false)
  const last = copy.steps.length - 1
  const next = step === last ? undefined : step + 1

  const list = useRef<HTMLOListElement>(null)
  const parcel = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const shake = useMotionValue(0)
  const spring = calm ? INSTANT : HEAVY

  const goTo = (target: number) => {
    setRefused(false)
    setOrder({ step: target, from: parcel.current?.getBoundingClientRect() })
  }

  // The parcel now belongs to another step: it leaves from where it was seen last.
  useLayoutEffect(() => {
    const home = parcel.current?.parentElement?.getBoundingClientRect()
    if (from === undefined || home === undefined) return
    x.jump(from.left - home.left)
    y.jump(from.top - home.top)
    animate(x, 0, spring)
    animate(y, 0, spring)
  }, [from, spring, x, y])

  const underParcel = () => {
    const held = parcel.current?.getBoundingClientRect()
    if (held === undefined || list.current === null) return undefined
    return stepUnder(
      Array.from(list.current.children, (child) => child.getBoundingClientRect()),
      held,
    )
  }

  const putDown = () => {
    const target = underParcel()
    setOver(undefined)
    setCarried(false)
    if (next !== undefined && target === next) {
      goTo(next)
      return
    }
    animate(x, 0, spring)
    animate(y, 0, spring)
    if (target === undefined || target === step) return
    setRefused(next !== undefined)
    if (!calm) animate(shake, [0, -9, 8, -5, 3, 0], { duration: 0.5, delay: 0.12 })
  }

  const owner = next === undefined ? undefined : copy.steps[next]

  return (
    <FigureFrame title={copy.title} hint={copy.hint}>
      <div className="@container">
        <ol ref={list} className="grid @xl:grid-cols-5">
          {copy.steps.map((entry, index) => (
            <li
              key={entry.name}
              aria-current={index === step ? 'step' : undefined}
              data-alive={!calm && carried && (index === over || index === step) ? '' : undefined}
              className="border-rule grid grid-cols-[4.25rem_1fr_3.5rem] items-center gap-x-4 border-b py-1.5 @xl:grid-cols-1 @xl:justify-items-center @xl:gap-x-0 @xl:border-0 @xl:py-0 @xl:text-center"
            >
              <Place index={index} here={index === step} done={index <= step} />
              <div
                aria-hidden="true"
                className={`relative row-start-1 h-14 w-[3.85rem] @xl:row-start-2 @xl:mt-3 @5xl:mt-4 @5xl:h-20 @5xl:w-[5.5rem] ${
                  index === step ? 'z-10' : ''
                }`}
              >
                {index === last ? null : (
                  <span className="border-rule absolute top-1/2 left-full mx-3 hidden w-16 border-t border-dashed @xl:block @5xl:w-32" />
                )}
                <Slot index={index} next={index === next} over={index === over} />
                {index === step ? (
                  <motion.div
                    ref={parcel}
                    drag={next !== undefined}
                    dragMomentum={false}
                    className="text-ink absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
                    style={{ x, y, rotate: shake }}
                    whileDrag={{ scale: 1.14 }}
                    onDragStart={() => {
                      setCarried(true)
                      setRefused(false)
                    }}
                    onDrag={() => {
                      const target = underParcel()
                      if (target !== over) setOver(target)
                    }}
                    onDragEnd={putDown}
                  >
                    <Parcel step={step} />
                  </motion.div>
                ) : null}
              </div>
              <p className="leading-tight @xl:mt-3">
                <span
                  className={`block text-xl transition-colors duration-(--dur-kyu) @xl:text-lg ${
                    index === step ? 'text-accent' : ''
                  } ${index > step ? 'text-ink-soft' : ''}`}
                >
                  {entry.name}
                </span>
                <span className="text-ink-soft font-mono text-xs">{entry.role}</span>
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            onClick={() => {
              goTo(next ?? 0)
            }}
            className="pill px-4 py-2 font-mono text-sm"
          >
            {next === undefined ? copy.again : copy.next}
          </button>
          <output className="text-accent min-h-[1.5em] text-lg leading-snug italic">
            {refused && owner !== undefined
              ? interpolateText(copy.refused, { role: owner.turn })
              : ''}
          </output>
        </div>
      </div>
    </FigureFrame>
  )
}

interface PlaceProps {
  readonly index: number
  readonly here: boolean
  readonly done: boolean
}

/** Who has the order at a step. It gives a small jump when the order arrives. */
function Place({ index, here, done }: PlaceProps) {
  return (
    <div className="relative col-start-3 row-start-1 h-11 w-14 @xl:col-start-1 @5xl:h-[3.75rem] @5xl:w-[4.75rem]">
      <motion.svg
        viewBox="0 0 56 44"
        aria-hidden="true"
        className={`boils size-full overflow-visible transition-opacity duration-(--dur-kyu) ${
          done ? '' : 'opacity-55'
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ y: here ? [0, -6, 0] : 0 }}
        transition={{ duration: 0.4, delay: here ? 0.25 : 0 }}
      >
        <path d={PLACES[index]} />
      </motion.svg>
      <Tick done={done} seed={index + 1} />
    </div>
  )
}

interface SlotProps {
  readonly index: number
  readonly next: boolean
  readonly over: boolean
}

/** Where the order is put down. The one it has to go to next is drawn darker. */
function Slot({ index, next, over }: SlotProps) {
  return (
    <svg
      viewBox="0 0 62 56"
      className={`absolute inset-0 size-full overflow-visible transition-[color,opacity] duration-(--dur-kyu) ${
        next ? 'text-accent' : 'text-ink-soft opacity-45'
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth={next && over ? 2.6 : 1.5}
      strokeDasharray="4 5"
      strokeLinecap="round"
    >
      <path d={boxPath(1, 1, 60, 54, index + 41)} />
    </svg>
  )
}

/** The order. Its drawing changes with the step, line by line. */
function Parcel({ step }: { readonly step: number }) {
  return (
    <svg
      viewBox="-7 -6 62 56"
      className="boils size-full overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* The whole square can be taken, and not only the lines. */}
      <rect x={-7} y={-6} width={62} height={56} fill="transparent" stroke="none" />
      <motion.path
        key={step}
        d={PARCELS[step]}
        initial={{ pathLength: 0.35 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5 }}
      />
    </svg>
  )
}

interface TickProps {
  readonly done: boolean
  readonly seed: number
}

/** A small circle in pencil, ticked by hand once the step is done. */
function Tick({ done, seed }: TickProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden="true"
      className="text-accent absolute -right-2.5 -bottom-1.5 size-6 overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <motion.g
        initial={false}
        animate={{ opacity: done ? 1 : 0, scale: done ? 1 : 0.6 }}
        transition={{ duration: 0.2 }}
      >
        <path
          d={circlePath(11, 18, seed)}
          transform="translate(8 4)"
          strokeWidth={1.5}
          fill="var(--paper)"
        />
        <motion.path
          d="M8 14l5 6L25 3"
          strokeWidth={2.8}
          initial={false}
          animate={{ pathLength: done ? 1 : 0 }}
          transition={{ duration: 0.3, delay: done ? 0.35 : 0 }}
        />
      </motion.g>
    </svg>
  )
}
