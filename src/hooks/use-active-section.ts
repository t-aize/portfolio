/**
 * Which section of the page is being read.
 *
 * The spine marks the current stop of the journey. "Current" means: the last section whose top
 * has passed a line drawn at 40% of the viewport's height, which is roughly where eyes rest while
 * reading. Once the page cannot scroll any further, the last section is current, whatever its
 * height: a short closing section (Contact) never reaches the reading line on a tall screen, and
 * the visitor at the very bottom of the page is, without doubt, reading it.
 *
 * Why a scroll listener and not an IntersectionObserver: an observer holds on to the elements it
 * was given. When the page re-renders its sections (a locale switch, a hot reload in development,
 * a scroll position restored before hydration), it keeps watching nodes that have left the
 * document and the spine freezes on a stale stop. Here every update looks the sections up again by
 * `id`, so there is nothing to go stale. The work is a handful of `getBoundingClientRect` calls,
 * batched into one animation frame per burst of scroll events.
 */
import { useEffect, useState } from 'react'

/** The reading line, as a fraction of the viewport's height from its top. */
export const READING_LINE = 0.4

/** Pixels of slack when deciding that the page is scrolled to its end (sub-pixel zoom levels). */
const BOTTOM_SLACK = 2

/** Where each section stands, measured in viewport coordinates. */
export interface SectionPosition {
  readonly id: string
  /** Distance from the top of the viewport to the top of the section, in CSS pixels. */
  readonly top: number
}

/**
 * Picks the current section from measured positions. Pure, so the rule is testable on its own.
 *
 * @param sections        Sections in document order (missing ones already left out).
 * @param viewportHeight  `window.innerHeight`.
 * @param atBottom        Whether the page is scrolled to its end.
 * @returns The current section's `id`, or `undefined` above the first section.
 */
export function pickActiveSection(
  sections: readonly SectionPosition[],
  viewportHeight: number,
  atBottom: boolean,
): string | undefined {
  if (atBottom) return sections.at(-1)?.id

  const line = viewportHeight * READING_LINE
  let current: string | undefined
  for (const section of sections) {
    if (section.top <= line) current = section.id
    else break
  }
  return current
}

/** Measures the sections that are in the document right now. */
function measure(ids: readonly string[]): string | undefined {
  const sections: SectionPosition[] = []
  for (const id of ids) {
    const element = document.getElementById(id)
    if (element !== null) sections.push({ id, top: element.getBoundingClientRect().top })
  }
  const { scrollHeight } = document.documentElement
  const atBottom = window.scrollY + window.innerHeight >= scrollHeight - BOTTOM_SLACK
  return pickActiveSection(sections, window.innerHeight, atBottom)
}

/**
 * @param ids      `id` attributes of the sections to watch, in document order.
 * @param enabled  Pass `false` on pages that do not contain the sections.
 * @returns The `id` of the section being read, if any.
 */
export function useActiveSection(ids: readonly string[], enabled: boolean): string | undefined {
  const [active, setActive] = useState<string>()

  useEffect(() => {
    if (!enabled) return undefined

    let frame = 0
    const update = () => {
      frame = 0
      setActive(measure(ids))
    }
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update)
    }

    update()
    // The page can still move after the first paint: fonts settle, the intro releases the
    // layout, the browser restores a scroll position. Each of these ends in one of the events
    // below, and `load` covers the rest.
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    window.addEventListener('load', schedule)
    window.addEventListener('pageshow', schedule)
    const resizeObserver =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule)
    resizeObserver?.observe(document.body)
    // Sections rendered anew (a locale switch, a hot reload) without any scroll: measure again.
    const mutationObserver =
      typeof MutationObserver === 'undefined' ? undefined : new MutationObserver(schedule)
    mutationObserver?.observe(document.body, { childList: true, subtree: true })

    return () => {
      if (frame !== 0) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('load', schedule)
      window.removeEventListener('pageshow', schedule)
      resizeObserver?.disconnect()
      mutationObserver?.disconnect()
    }
  }, [ids, enabled])

  return enabled ? active : undefined
}
