/**
 * The background, as a line in time.
 *
 * Five moments, oldest first, on one line that is drawn when it comes into view. On a wide
 * screen the line runs across the page and each moment hangs from it; on a narrow one it runs
 * down the side. The last moment has not happened yet: its mark is only a circle.
 */
import { motion, useReducedMotion } from 'motion/react'

import { path } from '#/content/profile'
import { useLocale } from '#/hooks/use-locale'

export function Timeline() {
  const locale = useLocale()
  const calm = useReducedMotion() === true
  const line = {
    viewport: { once: true, margin: '0px 0px -15% 0px' },
    transition: {
      duration: calm ? 0 : 1.6,
      ease: [0.65, 0, 0.35, 1] as [number, number, number, number],
    },
  }

  return (
    <div className="relative mt-6">
      <motion.span
        aria-hidden="true"
        className="bg-accent absolute top-0 bottom-0 left-[5px] w-px origin-top xl:hidden"
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        {...line}
      />
      <motion.span
        aria-hidden="true"
        className="bg-accent absolute top-[5px] right-0 left-0 hidden h-px origin-left xl:block"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        {...line}
      />
      <ol className="grid gap-x-8 gap-y-8 xl:grid-cols-5">
        {path.map((entry, index) => (
          <li key={entry.id} data-reveal="row" className="group relative pl-8 xl:pt-9 xl:pl-0">
            <span
              aria-hidden="true"
              className={`ease-jo border-accent absolute top-0 left-0 size-[11px] rounded-full border transition-transform duration-(--dur-kyu) group-hover:scale-[1.7] ${
                index === path.length - 1 ? 'bg-paper' : 'bg-accent'
              }`}
            />
            <p className="small-print text-ink-soft">{entry.period[locale]}</p>
            <p className="ease-kyu group-hover:text-accent mt-2 text-2xl leading-tight transition-colors duration-(--dur-kyu)">
              {entry.title[locale]}
            </p>
            <p className="mt-2 max-w-[48ch] text-base leading-snug">{entry.text[locale]}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
