/**
 * A demonstration on the page: a drawing that can be handled, and its legend.
 *
 * One figure per project. Each shows one idea of the project, drawn in the ink of the page like
 * the figure of a printed book: no frame and no panel. The legend says what to do, and when the
 * data is made up.
 */
import type { ReactNode } from 'react'

import { figures } from '#/content/figures'
import { useLocale } from '#/hooks/use-locale'

interface FigureFrameProps {
  readonly title: string
  readonly hint: string
  /** The data of nearly every figure is made up, and the legend says so. */
  readonly real?: boolean
  readonly children: ReactNode
}

export function FigureFrame({ title, hint, real = false, children }: FigureFrameProps) {
  const locale = useLocale()

  return (
    <figure>
      {children}
      <figcaption className="text-ink-soft mt-5 text-base leading-snug text-pretty">
        <span className="text-ink italic">{title}.</span> {hint}
        {real ? null : <span className="opacity-80"> {figures[locale].disclaimer}.</span>}
      </figcaption>
    </figure>
  )
}
