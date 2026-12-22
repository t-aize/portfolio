/**
 * Cvault: a log that shows it was tampered with.
 *
 * The principle, not the code of the project: each line gets a fingerprint computed from it and
 * from the line above, for real, with the SHA-256 of the browser. Press a line to rewrite it,
 * and see what follows stop matching.
 */
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { figures } from '#/content/figures'
import { useLocale } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'

import { FigureFrame } from './figure'
import { fingerprints, firstBreak } from './fingerprint'

/** Characters of a fingerprint that are shown. */
const SHOWN = 12

export function CvaultFigure() {
  const locale = useLocale()
  const copy = figures[locale].cvault
  const [changed, setChanged] = useState<number>()
  const [prints, setPrints] = useState<{ sealed: string[]; current: string[] }>()

  useEffect(() => {
    let stale = false
    const { entries } = copy
    const compute = async () => {
      const [sealed, current] = await Promise.all([
        fingerprints(entries.map((entry) => entry.before)),
        fingerprints(entries.map((entry, at) => (at === changed ? entry.after : entry.before))),
      ])
      if (!stale) setPrints({ sealed, current })
    }
    // Without a secure context there is no crypto.subtle: the figure keeps its lines alone.
    void compute().catch(() => {})
    return () => {
      stale = true
    }
  }, [copy, changed])

  const broken = prints === undefined ? -1 : firstBreak(prints.sealed, prints.current)

  return (
    <FigureFrame title={copy.title} hint={copy.hint}>
      <ol className="font-mono text-sm lg:text-base">
        {copy.entries.map((entry, index) => {
          const wrong = broken !== -1 && index >= broken
          const print = prints?.current[index]?.slice(0, SHOWN) ?? ''
          return (
            <li key={entry.before}>
              <button
                type="button"
                aria-pressed={index === changed}
                aria-label={interpolateText(copy.tamper, { line: index + 1 })}
                onClick={() => {
                  setChanged(index === changed ? undefined : index)
                }}
                className="hover:text-accent ease-kyu grid w-full cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-2.5 text-left transition-colors duration-(--dur-kyu)"
              >
                <span className="text-ink-soft tabular-nums">{index + 1}</span>
                {index === changed ? (
                  <span className="flex flex-wrap gap-x-3">
                    <s className="decoration-signal text-ink-soft decoration-2">{entry.before}</s>
                    <span className="text-signal">{entry.after}</span>
                  </span>
                ) : (
                  <span>{entry.before}</span>
                )}
                <motion.span
                  key={print}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: wrong ? (index - broken) * 0.12 : 0 }}
                  className={`flex items-center gap-2 tabular-nums ${wrong ? 'text-signal' : 'text-accent'}`}
                >
                  {print}
                  <Seal broken={wrong} />
                </motion.span>
              </button>
            </li>
          )
        })}
      </ol>
      <output className="mt-4 block text-2xl leading-snug lg:text-3xl">
        {broken === -1 ? copy.sealed : interpolateText(copy.broken, { line: broken + 1 })}
      </output>
    </FigureFrame>
  )
}

/** A closed or a broken seal, so the state is not told by the colour alone. */
function Seal({ broken }: { readonly broken: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="size-3"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={broken ? 'M2 2l8 8M10 2l-8 8' : 'M1.5 6.5l3 3 6-7'} />
    </svg>
  )
}
