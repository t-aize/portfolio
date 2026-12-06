/**
 * The preview window of the CV.
 *
 * A native `<dialog>` opened with `showModal()`. That one call gives what a modal needs and
 * what is so easy to get wrong by hand: the rest of the page becomes inert, the focus moves
 * inside and cannot leave, Escape closes it, and the browser announces it as a dialog with
 * the name given by `aria-labelledby`. This component only adds what the platform leaves out:
 * a click on the dimmed page around the sheet closes the window too. That is a comfort for the
 * pointer only (the keyboard has Escape and the close button), so it is a plain listener on
 * the window, not a handler that would turn a `<div>` into a control.
 *
 * Inside: a bar (what this is, the PDF to download, the page to open, a way out) and the sheet
 * of the CV in the language of the page, rendered by the very component that the PDF was
 * printed from. The preview is not an image of the file: it is the same document.
 *
 * The window is rendered at the end of `<body>`, not where the link is: its place in the page
 * (inside a list, inside a block that slides in) should have no say in how it is drawn.
 *
 * This module is loaded on demand by `cv-preview.tsx`.
 */
import { Link } from '@tanstack/react-router'
import { useCallback, useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

import { cvInterface, cvPdfPath } from '#/content/cv'
import { useLocale } from '#/hooks/use-locale'
import { localeParams } from '#/lib/locale'

import { CvSheet } from './cv-sheet'

/** What is neither the bar nor the sheet: the dimmed page, and the room around the sheet. */
const BACKDROP = '.cv-dialog, .cv-dialog-scroll'

interface CvDialogProps {
  /** Called once the window has closed, whatever closed it. */
  readonly onClose: () => void
}

export function CvDialog({ onClose }: CvDialogProps) {
  const locale = useLocale()
  const words = cvInterface[locale]
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Opened from an effect: `showModal()` is what makes it modal, the `open` attribute is not.
  useEffect(() => {
    const element = dialog.current
    if (element === null) return undefined
    if (!element.open) element.showModal()

    /** A click that lands on the room around the sheet, not on the sheet or in the bar. */
    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.matches(BACKDROP)) element.close()
    }
    element.addEventListener('click', closeOnBackdrop)
    return () => {
      element.removeEventListener('click', closeOnBackdrop)
    }
  }, [])

  const close = useCallback(() => {
    dialog.current?.close()
  }, [])

  return createPortal(
    <dialog ref={dialog} className="cv-dialog" aria-labelledby={titleId} onClose={onClose}>
      <div className="cv-dialog-bar">
        <p id={titleId} className="small-print">
          {words.dialogTitle}
        </p>
        <div className="cv-actions">
          <a href={cvPdfPath(locale)} download className="cv-download small-print">
            {words.download}
          </a>
          <Link
            to="/{-$locale}/cv"
            params={localeParams(locale)}
            onClick={close}
            className="small-print text-link"
          >
            {words.openPage}
          </Link>
        </div>
        <button type="button" onClick={close} className="cv-close small-print">
          {words.close}
          <Cross />
        </button>
      </div>
      <div className="cv-dialog-scroll">
        <CvSheet locale={locale} />
      </div>
    </dialog>,
    document.body,
  )
}

/** Drawn, like the outbound arrow: a multiplication sign is not a close button. */
function Cross() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 10"
      className="size-[0.8em]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path d="M1.5 1.5 8.5 8.5M8.5 1.5 1.5 8.5" />
    </svg>
  )
}
