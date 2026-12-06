/**
 * The link that opens the preview of the CV.
 *
 * It is a real link to the page of the CV. Without JavaScript, with a middle click or with a
 * modifier key, it does what a link does and the visitor lands on `/cv`. With an ordinary
 * click it opens the preview window over the current page instead, which is what the visitor
 * asked for: a look at the CV without leaving where they are.
 *
 * The window, the sheet and the text of the CV are in a chunk of their own, loaded on that
 * first click: a visitor who never opens the CV never downloads it. Hovering the link already
 * warms the page of the CV up (the router preloads links on intent), and the two share that
 * chunk, so the window is usually there at once.
 *
 * Focus: the window is a modal `<dialog>`, so the browser moves the focus inside and gives it
 * back. It is also given back here by hand, to this link, because the window is removed from
 * the page as it closes and not every browser remembers the way then.
 */
import { Link } from '@tanstack/react-router'
import { lazy, type MouseEvent, Suspense, useCallback, useRef, useState } from 'react'

import { useTranslation } from '#/hooks/use-locale'
import { localeParams } from '#/lib/locale'

const CvDialog = lazy(async () => {
  const module = await import('./cv-dialog')
  return { default: module.CvDialog }
})

interface CvPreviewProps {
  readonly className?: string | undefined
}

export function CvPreview({ className }: CvPreviewProps) {
  const { locale, t } = useTranslation()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLAnchorElement>(null)

  const show = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    // Anything but a plain left click is a request for the link itself: a new tab, a download.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    setOpen(true)
  }, [])

  const hide = useCallback(() => {
    setOpen(false)
    trigger.current?.focus()
  }, [])

  return (
    <>
      <Link
        ref={trigger}
        to="/{-$locale}/cv"
        params={localeParams(locale)}
        onClick={show}
        aria-haspopup="dialog"
        aria-label={t.cv.previewLabel}
        className={className}
      >
        {t.cv.preview}
      </Link>
      {open ? (
        <Suspense fallback={null}>
          <CvDialog onClose={hide} />
        </Suspense>
      ) : null}
    </>
  )
}
