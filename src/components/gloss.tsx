/**
 * The Japanese word beside a heading, set vertically (縦書き, tategaki) the way a Japanese
 * sleeve mixes two directions on one page.
 *
 * It used to be a very large word behind the text, and it made the text harder to read. It now
 * stands next to the heading, small and in the accent colour, where it can be pointed at: its
 * reading and its meaning come up in a bubble. It is a decoration with a meaning, hidden
 * from assistive technology like all the Japanese of the site (`typography/ja.tsx`), and the
 * heading reads normally without it.
 */
import { motion } from 'motion/react'

import { japanese, type JapaneseKey } from '#/content/japanese'
import { PopupCard, usePopup } from '#/features/annotations/popup'
import { useTranslation } from '#/hooks/use-locale'

import { Ja } from './typography/ja'

interface GlossProps {
  readonly term: JapaneseKey
}

export function Gloss({ term }: GlossProps) {
  const { locale } = useTranslation()
  const popup = usePopup()
  const { reading, meaning } = japanese[term]

  return (
    <motion.span
      aria-hidden="true"
      onPointerEnter={popup.anchor.onPointerEnter}
      onPointerLeave={popup.anchor.onPointerLeave}
      onPointerDown={popup.anchor.onPointerDown}
      onClick={popup.anchor.onClick}
      data-reveal="rise"
      className="gloss tategaki"
    >
      <Ja term={term} />
      <PopupCard popup={popup}>
        <span className="block text-[0.9375rem] leading-tight whitespace-nowrap">
          <i>{reading}</i>, {meaning[locale]}
        </span>
      </PopupCard>
    </motion.span>
  )
}
