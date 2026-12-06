/**
 * The intro: a count-in before the site starts.
 *
 * What plays is written in CSS (sections 1 and 2 of `design/motion.css`): a sheet of paper
 * covers the page, dots light up at the tempo of the site, the sheet slides away leaving its
 * edge where the spine is, and the parts of the page come in behind it, one after the other.
 * This component provides the markup and keeps two attributes of `<html>` up to date so the
 * stylesheet knows where the sequence is:
 *
 * - `data-intro` (set before the first paint by `design/boot-script.ts`) names the version
 *   that plays: "full", "short", or "skip" once the visitor has asked to get on with it;
 * - `data-intro-sheet` is "leaving" while the sheet slides away and "gone" afterwards.
 *
 * Skipping does not cut. Any key, click, scroll or touch during the count turns the version
 * into "skip": the sheet leaves at once, at its normal speed, and the arrival plays behind it
 * as it always does. Once the sheet is already leaving there is nothing left to skip and the
 * request is ignored, so a movement that has started is never restarted or interrupted.
 *
 * Both attributes are removed a few beats after the sheet has gone, when the last part of the
 * page has settled. Removing them earlier is what used to make the rest of the page appear all
 * at once: the arrival is keyed on `data-intro`, and it was being taken away mid-phrase.
 *
 * It is honest about what it is. Nothing is loading behind it: the page is already there,
 * complete, in the prerendered HTML. That is why it can be skipped at any instant, and why it
 * is absent for crawlers, without JavaScript and under reduced motion.
 */
import { type AnimationEvent, useEffect } from 'react'

import { Ja } from '#/components/typography/ja'
import { site } from '#/content/site'
import { INTRO_STARTED_AT } from '#/design/boot-script'
import { noteMs } from '#/design/tempo'
import { useTranslation } from '#/hooks/use-locale'
import { cssVars } from '#/lib/css-vars'

/** Names of the keyframes that slide the sheet away, in the normal and the skipped version. */
const LEAVE_ANIMATIONS: ReadonlySet<string> = new Set(['intro-leave', 'intro-leave-skip'])

/**
 * How long the arrival goes on after the sheet has left, in beats. The last part of the cover
 * comes in three beats after the arrival starts, the parts of the next section that show
 * under it follow a quarter of a beat apart (`motion/reveal.ts`), and each takes a beat and a
 * half; the sheet leaves a little under a beat into it. Eight beats covers that with room.
 */
export const SETTLE_BEATS = 8

/** Past this many pixels at load, the page is considered restored mid-scroll. */
const RESTORED_SCROLL_PX = 40

/** The four beats of the count-in. */
const BEATS = [0, 1, 2, 3] as const

/** Events that mean "I am here, show me the site". Tab is left alone: it reaches the button. */
const SKIP_EVENTS = ['pointerdown', 'wheel', 'touchmove'] as const

/** Ends the intro for good: the page is as if it had never played. */
export function endIntro(): void {
  const { dataset } = document.documentElement
  delete dataset['intro']
  delete dataset['introSheet']
  delete dataset[INTRO_STARTED_AT]
}

/** Asks for the count to be skipped. Does nothing once the sheet is on its way out. */
export function skipIntro(): void {
  const { dataset } = document.documentElement
  if (dataset['intro'] === undefined || dataset['introSheet'] !== undefined) return
  dataset['intro'] = 'skip'
}

function skipOnKey(event: KeyboardEvent): void {
  if (event.key !== 'Tab' && event.key !== 'Shift') skipIntro()
}

function markLeaving(event: AnimationEvent): void {
  if (LEAVE_ANIMATIONS.has(event.animationName)) {
    document.documentElement.dataset['introSheet'] = 'leaving'
  }
}

function markGone(event: AnimationEvent): void {
  if (!LEAVE_ANIMATIONS.has(event.animationName)) return
  document.documentElement.dataset['introSheet'] = 'gone'
  window.setTimeout(endIntro, noteMs('ha') * SETTLE_BEATS)
}

/** The stylesheet delays each dot by its index, in beats. */
function beatStyle(index: number) {
  return cssVars({ '--beat-index': index })
}

export function Intro() {
  const { t } = useTranslation()

  useEffect(() => {
    if (document.documentElement.dataset['intro'] === undefined) return undefined

    // Last resort: the page was restored in the middle of its scroll without the boot script
    // knowing. The cover is not on screen, so there is nothing for an intro to introduce.
    if (window.scrollY > RESTORED_SCROLL_PX) {
      endIntro()
      return undefined
    }

    const options = { passive: true } as const
    for (const type of SKIP_EVENTS) window.addEventListener(type, skipIntro, options)
    window.addEventListener('keydown', skipOnKey)
    return () => {
      for (const type of SKIP_EVENTS) window.removeEventListener(type, skipIntro)
      window.removeEventListener('keydown', skipOnKey)
    }
  }, [])

  return (
    <div className="intro">
      <div
        aria-hidden="true"
        onAnimationStart={markLeaving}
        onAnimationEnd={markGone}
        className="intro-sheet flex flex-col items-center justify-center gap-8"
      >
        <p className="flex items-baseline gap-4 text-4xl lg:text-6xl">
          <Ja term="signature" className="text-accent text-3xl lg:text-5xl" />
          {site.name}
        </p>
        <div className="intro-count flex items-center gap-4">
          {BEATS.map((beat) => (
            <span key={beat} className="intro-beat size-2 rounded-full" style={beatStyle(beat)} />
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={skipIntro}
        className="intro-skip small-print text-ink-soft hover:text-ink absolute bottom-6 left-1/2 -translate-x-1/2 cursor-pointer px-4 py-3"
      >
        {t.a11y.skipIntro}
      </button>
    </div>
  )
}
