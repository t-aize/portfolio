/**
 * All4sport: an order that moves from hand to hand.
 *
 * Every step is entered by the role that owns it, which is the rule the project was built on.
 */
import { motion } from 'motion/react'
import { useState } from 'react'

import { figures } from '#/content/figures'
import { circlePath } from '#/features/annotations/rough'
import { useLocale } from '#/hooks/use-locale'

import { FigureFrame } from './figure'

export function OrderFigure() {
  const locale = useLocale()
  const copy = figures[locale].all4sport
  const [step, setStep] = useState(1)
  const last = copy.steps.length - 1

  return (
    <FigureFrame title={copy.title} hint={copy.hint}>
      <div className="max-w-[40rem]">
        <ol className="relative">
          {copy.steps.map((entry, index) => (
            <li
              key={entry.name}
              aria-current={index === step ? 'step' : undefined}
              className={`relative grid grid-cols-[1.75rem_1fr_auto] items-center gap-x-4 py-2 transition-opacity duration-(--dur-kyu) ${
                index > step ? 'opacity-55' : ''
              }`}
            >
              <Tick done={index <= step} seed={index + 1} />
              <span className={index === step ? 'text-accent text-xl' : 'text-xl'}>
                {entry.name}
              </span>
              <span className="text-ink-soft font-mono text-xs sm:text-sm">{entry.role}</span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => {
            setStep(step === last ? 0 : step + 1)
          }}
          className="pill mt-5 px-4 py-2 font-mono text-sm"
        >
          {step === last ? copy.again : copy.next}
        </button>
      </div>
    </FigureFrame>
  )
}

interface TickProps {
  readonly done: boolean
  readonly seed: number
}

/** A circle in pencil, ticked by hand once the step is done. */
function Tick({ done, seed }: TickProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden="true"
      className={`size-7 overflow-visible ${done ? 'text-accent' : 'text-ink-soft'}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={circlePath(11, 18, seed)} transform="translate(8 4)" strokeWidth={1.5} />
      <motion.path
        d="M8 14l5 6L25 3"
        strokeWidth={2.5}
        initial={false}
        animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
    </svg>
  )
}
