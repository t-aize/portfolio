/**
 * The end of the record: a disc that has played through, and the way to turn it over.
 *
 * It sits in the last section of every page. The disc turns and the arm travels towards the
 * label as the page scrolls (CSS, scroll-driven: section 2 of `design/discoveries.css`), so
 * reaching the bottom of the page is reaching the run-out groove. Under it, a button turns the
 * record over: the other side of the site, from the top.
 *
 * It also says how many times this visitor has played the record, and when the last time was.
 * That line comes from the browser's own memory (`memory.ts`): it is empty in the prerendered
 * HTML and for a first-time visitor it simply says so.
 *
 * The drawing is decoration and hidden from assistive technology. The button and the line of
 * text are real, and the button does exactly what the one on the spine does.
 */
import { useEffect, useState } from 'react'

import { Ja } from '#/components/typography/ja'
import type { Dictionary } from '#/content/i18n'
import { flipSide, useSide } from '#/features/side-flip/side-store'
import { useTranslation } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'

import { dayOf, daysBetween, type Memory, recordPlay, useMemory, wearLevel } from './memory'

/**
 * The sentence about the visits: which one this is, and how long ago the previous one was.
 * Nothing at all before the first visit has been counted.
 */
export function playLine(memory: Memory, today: string, t: Dictionary['discoveries']): string {
  if (memory.plays === 0) return ''
  if (memory.plays === 1 || memory.previous === undefined) return t.plays.first

  const count = interpolateText(t.plays.count, { count: memory.plays })
  const days = daysBetween(memory.previous, today)
  if (days <= 0) return `${count} ${t.plays.today}`
  if (days === 1) return `${count} ${t.plays.yesterday}`
  return `${count} ${interpolateText(t.plays.days, { days })}`
}

/** Turns the record over and goes back to the first groove. */
function turnOver(): void {
  flipSide()
  window.scrollTo({
    top: 0,
    behavior: document.documentElement.dataset['motion'] === 'on' ? 'smooth' : 'auto',
  })
}

export function EndOfRecord() {
  const { t } = useTranslation()
  const side = useSide()
  const memory = useMemory()
  const [today] = useState(() => dayOf(new Date()))

  // Count the visit, and let the stylesheet age the paper of the records accordingly.
  useEffect(() => {
    recordPlay()
  }, [])
  useEffect(() => {
    const level = wearLevel(memory.plays)
    if (level > 0) document.documentElement.dataset['wear'] = String(level)
  }, [memory.plays])

  return (
    <div data-reveal="settle" className="flex flex-col items-start gap-5">
      <div aria-hidden="true" className="runout">
        <span className="runout-disc">
          <span className="runout-label">
            <Ja term="sideA" className="side-b:hidden" />
            <Ja term="sideB" className="side-b:inline hidden" />
          </span>
        </span>
        <span className="runout-arm" />
      </div>

      <button
        type="button"
        onClick={turnOver}
        className="text-link small-print cursor-pointer"
        title={side === 'a' ? t.a11y.flipToSideB : t.a11y.flipToSideA}
      >
        {t.discoveries.flip}
      </button>
      {/* Empty until the browser's memory is read: reserved so nothing shifts when it fills. */}
      <p className="small-print text-ink-soft min-h-[1lh]">
        {playLine(memory, today, t.discoveries)}
      </p>
    </div>
  )
}
