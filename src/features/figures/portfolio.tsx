/**
 * Portfolio: the three curves of the site, side by side.
 *
 * Three dots leave together and arrive together, and none travels the same way. The curves are
 * the real ones (`design/easings.ts`), and so are their durations.
 */
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'

import { figures } from '#/content/figures'
import { EASINGS } from '#/design/easings'
import { linePath } from '#/features/annotations/rough'
import { useLocale } from '#/hooks/use-locale'

import { FigureFrame } from './figure'

const SIDE = 150
const SECONDS = 1.6

export function PortfolioFigure() {
  const locale = useLocale()
  const copy = figures[locale].portfolio
  const frame = useRef<HTMLDivElement>(null)
  const visible = useInView(frame)
  const calm = useReducedMotion() === true
  const moving = visible && !calm

  return (
    <FigureFrame title={copy.title} hint={copy.hint} real>
      <div ref={frame} className="grid max-w-[60rem] grid-cols-3 gap-x-6 lg:gap-x-14">
        {copy.curves.map(({ key, use }) => {
          const [x1, y1, x2, y2] = EASINGS[key]
          const travel = {
            duration: SECONDS,
            ease: [x1, y1, x2, y2] as [number, number, number, number],
            repeat: Infinity,
            repeatType: 'reverse' as const,
            repeatDelay: 0.5,
          }
          const linear = { ...travel, ease: 'linear' as const }
          return (
            <div key={key} className="group">
              <svg
                viewBox={`-8 -8 ${SIDE + 16} ${SIDE + 16}`}
                aria-hidden="true"
                className="w-full overflow-visible"
              >
                <path
                  d={`${linePath({ x: 0, y: -4 }, { x: 0, y: SIDE + 5 }, x1 * 90)} ${linePath({ x: -5, y: SIDE }, { x: SIDE + 4, y: SIDE }, x2 * 90)}`}
                  fill="none"
                  stroke="var(--ink)"
                  strokeLinecap="round"
                />
                <path
                  d={`M0 ${SIDE} C${x1 * SIDE} ${SIDE - y1 * SIDE} ${x2 * SIDE} ${SIDE - y2 * SIDE} ${SIDE} 0`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
                {moving ? (
                  <motion.circle
                    r={6}
                    fill="var(--signal)"
                    initial={{ cx: 0, cy: SIDE }}
                    animate={{ cx: SIDE, cy: 0 }}
                    transition={{ cx: linear, cy: travel }}
                  />
                ) : null}
              </svg>
              <div className="bg-rule relative mt-5 h-px">
                {moving ? (
                  <motion.span
                    className="absolute inset-0"
                    initial={{ x: '0%' }}
                    animate={{ x: '100%' }}
                    transition={travel}
                  >
                    <span className="bg-accent absolute top-1/2 left-0 size-3.5 -translate-1/2 rounded-full" />
                  </motion.span>
                ) : null}
              </div>
              <p className="mt-4 font-mono text-sm">{key}</p>
              <p className="text-ink-soft leading-snug">{use}</p>
            </div>
          )
        })}
      </div>
    </FigureFrame>
  )
}
