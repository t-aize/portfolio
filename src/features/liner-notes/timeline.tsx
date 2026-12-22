/**
 * The background, as a line in time.
 *
 * Five moments, oldest first, on one line that is drawn when it comes into view. On a wide
 * screen the line runs across the page like a shelf: a drawing stands on it over each moment,
 * and the words hang from it. On a narrow one it runs down the side. The last moment has not
 * happened yet: its mark is only a circle.
 *
 * A drawing wakes up when its moment is pointed at or touched, and can be slid along the line,
 * which pulls it back (`sketches.tsx`). It also plays once by itself when it comes into view:
 * nothing else tells a visitor that it can.
 */
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { path, type PathEntry } from '#/content/profile'
import { useLocale } from '#/hooks/use-locale'

import { Sketch } from './sketches'

/** How long a drawing plays when no pointer stays on it. */
const PLAY_MS = 2300
/** It starts by itself once its row has arrived, each one a little after the one before. */
const FIRST_PLAY_MS = 1100
const NEXT_PLAY_MS = 420

export function Timeline() {
  const calm = useReducedMotion() === true
  const frame = useRef<HTMLDivElement>(null)
  const seen = useInView(frame, { once: true, margin: '0px 0px -15% 0px' })
  const line = {
    transition: {
      duration: calm ? 0 : 1.6,
      ease: [0.65, 0, 0.35, 1] as [number, number, number, number],
    },
  }

  return (
    <div ref={frame} className="relative mt-6 [--shelf:6.5rem]">
      <motion.span
        aria-hidden="true"
        className="bg-accent absolute top-0 bottom-0 left-[5px] w-px origin-top xl:hidden"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: seen ? 1 : 0 }}
        {...line}
      />
      <motion.span
        aria-hidden="true"
        className="bg-accent absolute top-[calc(var(--shelf)+5px)] right-0 left-0 hidden h-px origin-left xl:block"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: seen ? 1 : 0 }}
        {...line}
      />
      <ol className="grid gap-x-8 gap-y-10 xl:grid-cols-5">
        {path.map((entry, index) => (
          <Moment key={entry.id} entry={entry} index={index} />
        ))}
      </ol>
    </div>
  )
}

interface MomentProps {
  readonly entry: PathEntry
  readonly index: number
}

function Moment({ entry, index }: MomentProps) {
  const locale = useLocale()
  const calm = useReducedMotion() === true
  const row = useRef<HTMLLIElement>(null)
  const seen = useInView(row, { once: true, amount: 0.6 })
  const [pointed, setPointed] = useState(false)
  const [held, setHeld] = useState(false)
  /** Counts the times it plays by itself: 0 is not yet, and an odd number is playing. */
  const [turn, setTurn] = useState(0)
  const playing = turn % 2 === 1
  const alive = !calm && (pointed || held || playing)

  useEffect(() => {
    if (!seen || turn > 0) return undefined
    const timer = window.setTimeout(
      () => {
        setTurn(1)
      },
      FIRST_PLAY_MS + index * NEXT_PLAY_MS,
    )
    return () => {
      window.clearTimeout(timer)
    }
  }, [seen, turn, index])

  useEffect(() => {
    if (!playing) return undefined
    const timer = window.setTimeout(() => {
      setTurn(turn + 1)
    }, PLAY_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [playing, turn])

  return (
    <motion.li
      ref={row}
      data-reveal="row"
      data-alive={alive ? '' : undefined}
      className="group relative pl-8 xl:pt-[calc(var(--shelf)+2.25rem)] xl:pl-0"
      onHoverStart={() => {
        setPointed(true)
      }}
      onHoverEnd={() => {
        setPointed(false)
      }}
      onPointerDown={(event) => {
        if (event.pointerType !== 'mouse' && !playing) setTurn(turn % 2 === 0 ? turn + 1 : turn)
      }}
    >
      <motion.div
        aria-hidden="true"
        className="text-ink border-accent/45 mb-4 h-20 w-fit cursor-grab border-b select-none active:cursor-grabbing xl:absolute xl:top-0 xl:left-3 xl:mb-0 xl:h-[calc(var(--shelf)+4px)] xl:border-0"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.32}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 13 }}
        onDragStart={() => {
          setHeld(true)
        }}
        onDragEnd={() => {
          setHeld(false)
        }}
      >
        <Sketch id={entry.id} alive={alive} />
      </motion.div>
      <span
        aria-hidden="true"
        className={`ease-jo border-accent absolute top-0 left-0 size-[11px] rounded-full border transition-transform duration-(--dur-kyu) group-data-alive:scale-[1.7] xl:top-(--shelf) ${
          index === path.length - 1 ? 'bg-paper' : 'bg-accent'
        }`}
      />
      <p className="small-print text-ink-soft">{entry.period[locale]}</p>
      <p className="ease-kyu group-hover:text-accent mt-2 text-2xl leading-tight transition-colors duration-(--dur-kyu)">
        {entry.title[locale]}
      </p>
      <p className="mt-2 max-w-[48ch] text-base leading-snug">{entry.text[locale]}</p>
    </motion.li>
  )
}
