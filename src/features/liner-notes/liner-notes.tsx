/**
 * The liner notes: who Tom is, and what he is doing now.
 *
 * On a record, the liner notes are the text inside the sleeve where someone explains where the
 * music comes from. Here: where Tom comes from, in four paragraphs, with a column on the side
 * for what is true this season only. That column is a slip of paper laid on the page, a shade
 * deeper than it, so the two kinds of text do not read as one.
 *
 * Under the text, the background: four lines of credits (an internship, a library, another
 * internship, freelance work), set side by side like the credits at the bottom of a sleeve.
 * Next to the "now" slip, a link leads to the technology watch.
 *
 * The first paragraph is set larger, the way a printed text opens. The rest runs in two
 * columns on a wide screen, each around forty-five characters wide: this is the part of the
 * journey that is read, and the columns use the width without stretching the lines.
 */
import { Link } from '@tanstack/react-router'

import { SECTION_CLASS, SectionGloss, SectionHeading } from '#/components/headings'
import { stopId, stopNumber } from '#/components/navigation'
import { Ja } from '#/components/typography/ja'
import { about, now, nowUpdated, path } from '#/content/profile'
import { useTranslation } from '#/hooks/use-locale'
import { localeParams } from '#/lib/locale'

export function LinerNotes() {
  const { locale, t } = useTranslation()
  const [opening, ...paragraphs] = about[locale]

  return (
    <section id={stopId('notes')} aria-labelledby="notes-heading" className={SECTION_CLASS}>
      <SectionGloss term="about" />
      <div>
        <SectionHeading id="notes-heading" number={stopNumber('notes')}>
          {t.notes.heading}
        </SectionHeading>
      </div>

      <div className="mt-8 grid items-start gap-x-14 gap-y-12 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="text-xl leading-relaxed">
          <p
            data-reveal="rise"
            className="max-w-[36ch] text-3xl leading-[1.2] font-[450] tracking-[-0.015em] lg:text-[2.5rem]"
          >
            {opening}
          </p>
          {/* Two columns of text, like the inside of a gatefold sleeve. */}
          <div className="mt-8 max-w-[58ch] space-y-5 md:max-w-none md:columns-2 md:gap-12">
            {paragraphs.map((paragraph) => (
              <p key={paragraph} data-reveal="rise" className="break-inside-avoid">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <aside
            aria-labelledby="now-heading"
            data-reveal="row"
            className="bg-surface/70 px-6 pt-6 pb-5"
          >
            <h3 id="now-heading" className="small-print text-accent flex items-center gap-3">
              <Ja term="now" className="text-sm leading-none tracking-normal" />
              {t.notes.nowHeading}
            </h3>
            <ul className="mt-4 space-y-3 text-lg leading-snug">
              {now[locale].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="small-print text-ink-soft mt-5">{nowUpdated[locale]}</p>
          </aside>

          {/* The way to the technology watch, the one long read outside this page. */}
          <p data-reveal="row" className="px-6">
            <span className="small-print text-accent block">{t.notes.veilleHeading}</span>
            <Link
              to="/{-$locale}/veille"
              params={localeParams(locale)}
              className="text-link mt-2 inline-block text-2xl leading-tight"
            >
              {t.veille.title}
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-12 lg:mt-16">
        <h3 data-reveal="rise" className="small-print text-accent">
          {t.notes.pathHeading}
        </h3>
        <ol className="mt-4 grid gap-x-10 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
          {path.map((entry) => (
            <li key={entry.id} data-reveal="row">
              <p className="small-print text-ink-soft">{entry.period[locale]}</p>
              <p className="mt-2 text-2xl leading-tight">{entry.title[locale]}</p>
              <p className="text-ink-soft mt-2 max-w-[40ch] leading-snug">{entry.text[locale]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
