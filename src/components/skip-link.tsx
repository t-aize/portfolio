/**
 * "Skip to content": the first focusable element of every page.
 *
 * The obi comes first in the document, so a keyboard user would otherwise tab through the whole
 * navigation on every page. The link is invisible until it receives focus, then appears on top
 * of everything.
 */
import { useTranslation } from '#/hooks/use-locale'

/** `id` of the main region, shared with the shell so the two cannot drift apart. */
export const MAIN_ID = 'main'

export function SkipLink() {
  const { t } = useTranslation()

  return (
    <a
      href={`#${MAIN_ID}`}
      className="small-print bg-ink text-paper sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-3"
    >
      {t.a11y.skipToContent}
    </a>
  )
}
