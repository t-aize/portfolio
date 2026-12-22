/**
 * Headings: a large Latin line, and beside it the same word in Japanese, set vertically
 * (see `gloss.tsx`).
 */
import type { ReactNode } from 'react'

import type { JapaneseKey } from '#/content/japanese'

import { Gloss } from './gloss'

/**
 * Frame of a stop of the journey. There is no rule between two stops: the large heading is
 * separation enough, and a page ruled at every turn reads as a form.
 */
export const SECTION_CLASS = 'relative isolate pt-12 pb-16 lg:pt-20 lg:pb-28'

/**
 * Top of a stop on a wide screen: the heading on the left, a sentence of introduction on the
 * right, both standing on the same line. It uses the width of the page instead of stacking
 * everything in one narrow column.
 */
export const SECTION_HEAD_CLASS = 'grid gap-x-12 gap-y-6 lg:grid-cols-2 lg:items-end'

interface PageHeaderProps {
  /** Small print above the title: where this page sits in the catalogue. */
  readonly eyebrow: ReactNode
  readonly title: ReactNode
  /** The word beside the title. A page with nothing to gloss (the legal notice) has none. */
  readonly gloss?: JapaneseKey | undefined
}

/** The top of a deep page: its only `<h1>`. */
export function PageHeader({ eyebrow, title, gloss }: PageHeaderProps) {
  return (
    <header className="relative isolate pt-12 pb-8 lg:pt-16 lg:pb-10">
      <p className="small-print text-ink-soft">{eyebrow}</p>
      <div className="mt-6 flex items-end gap-4 lg:gap-6">
        <h1 className="text-[clamp(2.75rem,1.4rem+5.2vw,6rem)] leading-none">{title}</h1>
        {gloss === undefined ? null : <Gloss term={gloss} />}
      </div>
    </header>
  )
}

interface SectionHeadingProps {
  /** Referenced by the section's `aria-labelledby`. */
  readonly id: string
  /** The stop's number on the spine ("02"), printed here so the two can be matched. */
  readonly number?: string | undefined
  /** The same word in Japanese, beside the heading. */
  readonly gloss?: JapaneseKey | undefined
  readonly children: ReactNode
}

/**
 * The heading of a stop of the journey: its number, then its name, large.
 * Both are revealed on scroll (`motion/reveal.ts`): the number rises, the name is wiped in.
 */
export function SectionHeading({ id, number, gloss, children }: SectionHeadingProps) {
  return (
    <div>
      {number === undefined ? null : (
        <p aria-hidden="true" data-reveal="rise" className="small-print text-accent">
          {number}
        </p>
      )}
      <div className="mt-6 flex items-end gap-4 lg:gap-6">
        <h2
          id={id}
          data-reveal="wipe"
          className="text-[clamp(3rem,1.7rem+5.6vw,7.5rem)] leading-none"
        >
          {children}
        </h2>
        {gloss === undefined ? null : <Gloss term={gloss} />}
      </div>
    </div>
  )
}
