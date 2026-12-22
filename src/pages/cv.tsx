/**
 * The page of the CV: the sheet, and two things to do with it.
 *
 * This is the address to give someone ("thisistom.dev/cv"): it shows the same sheet as the
 * preview window and as the PDF, it offers the file, and it prints as the sheet alone, on one
 * page of A4, with Ctrl+P (the print rules are at the end of `design/cv.css`). The PDF files
 * are in fact this page, printed by `scripts/cv-pdf.ts`.
 *
 * The line above the sheet is not a heading. The sheet has its own (`<h1>`, the name), and a
 * page has one.
 */
import { Download } from 'lucide-react'

import { cvInterface, cvPdfPath } from '#/content/cv'
import { CvSheet } from '#/features/cv/cv-sheet'
import { useLocale } from '#/hooks/use-locale'

export function CvPage() {
  const locale = useLocale()
  const words = cvInterface[locale]

  return (
    <div className="cv-screen">
      <div className="cv-chrome">
        <p className="small-print text-ink-soft">{words.printHint}</p>
        <a href={cvPdfPath(locale)} download className="cv-download small-print">
          <Download className="arrow-fall size-[1.4em]" />
          {words.download}
        </a>
      </div>
      <CvSheet locale={locale} />
    </div>
  )
}
