/**
 * Borning challenge: thirteen weeks of activity for a team of six.
 *
 * One stroke of the pencil per activity, piled up by week, the way a score is kept on paper.
 * What counts in the challenge is the volume of the team, so nobody is told apart.
 */
import { motion } from 'motion/react'
import { useState } from 'react'

import { figures } from '#/content/figures'
import { linePath } from '#/features/annotations/rough'
import { useLocale } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'
import { seeded } from '#/lib/random'

import { FigureFrame } from './figure'

const PEOPLE = 6

interface Week {
  readonly number: number
  readonly total: number
}

/** Weeks of made-up activity. People tire in the middle and hurry at the end. */
const WEEKS: readonly Week[] = (() => {
  const random = seeded(13)
  return Array.from({ length: 13 }, (_, index) => {
    const energy = 2.4 + Math.cos((index / 12) * Math.PI * 2) * 1.3
    const shares = Array.from({ length: PEOPLE }, () => 1 + Math.round(random() * energy))
    return { number: index + 1, total: shares.reduce((sum, share) => sum + share, 0) }
  })
})()

const BUSIEST = Math.max(...WEEKS.map((week) => week.total))

/** Units of the drawing: the width of a column, and the height of one stroke. */
const COLUMN = 50
const STROKE = 10

export function BorningFigure() {
  const locale = useLocale()
  const copy = figures[locale].borning
  const [pointed, setPointed] = useState(WEEKS.length)
  const week = WEEKS[pointed - 1]

  return (
    <FigureFrame title={copy.title} hint={copy.hint}>
      <ol className="flex h-60 max-w-[52rem] items-stretch lg:h-72">
        {WEEKS.map(({ number, total }) => (
          <motion.li
            key={number}
            aria-label={interpolateText(copy.week, { week: number, total })}
            onPointerEnter={() => {
              setPointed(number)
            }}
            onPointerDown={() => {
              setPointed(number)
            }}
            className={`ease-kyu flex flex-1 flex-col transition-colors duration-(--dur-kyu) ${
              number === pointed ? 'text-accent' : 'text-ink-soft'
            }`}
          >
            <svg
              viewBox={`0 0 ${COLUMN} ${BUSIEST * STROKE}`}
              preserveAspectRatio="none"
              aria-hidden="true"
              className="min-h-0 w-full flex-1"
            >
              <path
                d={tally(total, number)}
                fill="none"
                stroke="currentColor"
                strokeWidth={number === pointed ? 3 : 2}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span aria-hidden="true" className="pt-3 text-center font-mono text-xs tabular-nums">
              {number}
            </span>
          </motion.li>
        ))}
      </ol>
      <p className="mt-4 text-2xl leading-snug tabular-nums lg:text-3xl">
        {week === undefined
          ? null
          : interpolateText(copy.week, { week: week.number, total: week.total })}
      </p>
    </FigureFrame>
  )
}

/** One pencil stroke per activity, piled up from the bottom of the column. */
function tally(total: number, seed: number): string {
  return Array.from({ length: total }, (_, index) => {
    const y = (BUSIEST - index - 0.5) * STROKE
    const lean = ((index * 7 + seed * 3) % 5) - 2
    return linePath({ x: 6, y: y + lean * 0.4 }, { x: COLUMN - 6 + lean, y }, seed * 40 + index)
  }).join(' ')
}
