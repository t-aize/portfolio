/**
 * Which section of the page is being read.
 *
 * The spine marks the current stop of the journey. "Current" means: the section that crosses a
 * line drawn at 40% of the viewport's height, which is roughly where eyes rest while reading.
 * An IntersectionObserver with a zero-height root margin reports exactly that, without a scroll
 * listener and without measuring anything on the main thread.
 */
import { useEffect, useState } from 'react'

/** The reading line: a strip of zero height, 40% down the viewport. */
const READING_LINE = '-40% 0px -60% 0px'

/**
 * @param ids      `id` attributes of the sections to watch, in document order.
 * @param enabled  Pass `false` on pages that do not contain the sections.
 * @returns The `id` of the section under the reading line, if any.
 */
export function useActiveSection(ids: readonly string[], enabled: boolean): string | undefined {
  const [active, setActive] = useState<string>()

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: READING_LINE },
    )
    for (const id of ids) {
      const section = document.getElementById(id)
      if (section !== null) observer.observe(section)
    }
    return () => {
      observer.disconnect()
    }
  }, [ids, enabled])

  return enabled ? active : undefined
}
