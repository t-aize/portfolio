/**
 * Headings, and the Japanese word that stands behind each section.
 *
 * The typographic signature of the site is the way a Japanese sleeve mixes two directions on
 * one page: a horizontal Latin heading, and the same word in Japanese set vertically (縦書き,
 * tategaki). Here the Japanese word is large and faint, printed in the margin behind the
 * section like a watermark in the paper: it gives each stop of the journey a body without
 * adding anything to read. It is decoration with a meaning, hidden from assistive technology
 * (see `components/typography/ja.tsx`), and the heading reads normally.
 */
import type { ReactNode } from 'react'

import type { JapaneseKey } from '#/content/japanese'

import { Ja } from './typography/ja'

/**
 * Frame of a stop of the journey: room around it, and a stacking context of its own so the
 * gloss can sit behind the text of the section without sliding under the background. There
 * is no rule between two stops: the large heading and the word behind it are separation
 * enough, and a page ruled at every turn reads as a form. The paddings are short on purpose:
 * the heading of the next stop is what shows at the bottom of the screen, and that is the
 * only invitation to scroll the site gives.
 */
export const SECTION_CLASS = 'relative isolate pt-10 pb-16 lg:pt-14 lg:pb-24'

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
  /** The word behind the title. A page with nothing to gloss (the legal notice) has none. */
  readonly gloss?: JapaneseKey | undefined
}

/** The top of a deep page: its only `<h1>`. */
export function PageHeader({ eyebrow, title, gloss }: PageHeaderProps) {
  return (
    <header className="relative isolate pt-12 pb-8 lg:pt-16 lg:pb-10">
      {gloss === undefined ? null : <SectionGloss term={gloss} />}
      <p className="small-print text-ink-soft">{eyebrow}</p>
      <h1 className="mt-6 text-[clamp(3rem,1.6rem+5.2vw,6rem)] leading-none">{title}</h1>
    </header>
  )
}

interface SectionGlossProps {
  readonly term: JapaneseKey
}

/**
 * The word behind a section. It must be a direct child of the section's frame, not of a block
 * that animates: a moving ancestor would become its positioning reference and carry it along.
 * Its drift with the scroll is written in section 4 of `design/motion.css`.
 */
export function SectionGloss({ term }: SectionGlossProps) {
  return (
    <Ja
      term={term}
      className="gloss tategaki pointer-events-none absolute top-10 right-0 -z-10 text-[clamp(5.5rem,3rem+11vw,12rem)] leading-none font-semibold select-none lg:top-14"
    />
  )
}

interface SectionHeadingProps {
  /** Referenced by the section's `aria-labelledby`. */
  readonly id: string
  /** The stop's number on the spine ("02"), printed here so the two can be matched. */
  readonly number?: string | undefined
  readonly children: ReactNode
}

/**
 * The heading of a stop of the journey: its number, then its name, large.
 * Both are revealed on scroll (`motion/reveal.ts`): the number rises, the name is wiped in.
 */
export function SectionHeading({ id, number, children }: SectionHeadingProps) {
  return (
    <div>
      {number === undefined ? null : (
        <p aria-hidden="true" data-reveal="rise" className="small-print text-accent">
          {number}
        </p>
      )}
      <h2
        id={id}
        data-reveal="wipe"
        className="mt-3 text-[clamp(3.25rem,1.9rem+5.6vw,7.5rem)] leading-none"
      >
        {children}
      </h2>
    </div>
  )
}
