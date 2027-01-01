/**
 * The liner notes: who Tom is, and what he is doing now.
 *
 * On a record, the liner notes are the text inside the sleeve where someone explains where the
 * music comes from. Here: where Tom comes from, in four paragraphs, with a column on the side
 * for what is true this season only. That column is a slip of paper laid on the page, a shade
 * deeper than it, so the two kinds of text do not read as one.
 *
 * Some words carry a note in the margin (`content/annotations.ts`): point at them. Under the
 * text, the background is a line in time (`timeline.tsx`). Under the "now" slip, two links lead
 * to the technology watch and to the music.
 *
 * The first paragraph is set larger, the way a printed text opens. The rest runs in two
 * columns on a wide screen, each around forty-five characters wide: this is the part of the
 * journey that is read, and the columns use the width without stretching the lines.
 */
import { Link } from '@tanstack/react-router'

import { SECTION_CLASS, SectionHeading } from '#/components/headings'
import { stopId, stopNumber } from '#/components/navigation'
import { Ja } from '#/components/typography/ja'
import { aboutNotes } from '#/content/annotations'
import { about, now, nowUpdated } from '#/content/profile'
import { AnnotatedText, firstWith } from '#/features/annotations/annotated-text'
import { useTranslation } from '#/hooks/use-locale'
import { localeParams } from '#/lib/locale'

import { Timeline } from './timeline'

export function LinerNotes() {
  const { locale, t } = useTranslation()
  const [opening = '', ...paragraphs] = about[locale]
  const notes = aboutNotes[locale]

  return (
    <section id={stopId('about')} aria-labelledby="about-heading" className={SECTION_CLASS}>
      <SectionHeading id="about-heading" number={stopNumber('about')} gloss="about">
        {t.about.heading}
      </SectionHeading>

      <div className="mt-8 grid items-start gap-x-14 gap-y-12 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="text-xl leading-relaxed">
          <p
            data-reveal="rise"
            className="max-w-[36ch] text-3xl leading-[1.2] font-[450] tracking-[-0.015em] lg:text-[2.5rem]"
          >
            <AnnotatedText notes={notes}>{opening}</AnnotatedText>
          </p>
          {/* Two columns of text, like the inside of a gatefold sleeve. */}
          <div className="mt-8 max-w-[58ch] space-y-5 md:max-w-none md:columns-2 md:gap-12">
            {paragraphs.map((paragraph) => (
              <p key={paragraph} data-reveal="rise" className="break-inside-avoid">
                {/* A note belongs to the first paragraph that has its word. */}
                <AnnotatedText
                  notes={notes.filter((note) => firstWith(about[locale], note.term) === paragraph)}
                >
                  {paragraph}
                </AnnotatedText>
              </p>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <aside
            aria-labelledby="now-heading"
            data-reveal="row"
            className="slip rotate-[0.8deg] px-6 pt-6 pb-5 transition-[rotate] duration-(--dur-kyu) hover:rotate-0"
          >
            <h3 id="now-heading" className="small-print text-accent flex items-center gap-3">
              <Ja term="now" className="text-sm leading-none tracking-normal" />
              {t.about.nowHeading}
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
            <span className="small-print text-accent block">{t.about.techWatchHeading}</span>
            <Link
              to="/{-$locale}/tech-watch"
              params={localeParams(locale)}
              className="text-link pencil-link mt-2 text-2xl leading-tight"
            >
              {t.techWatch.title}
            </Link>
          </p>
          <p data-reveal="row" className="px-6">
            <span className="small-print text-accent block">{t.about.listeningHeading}</span>
            <Link
              to="/{-$locale}/listening"
              params={localeParams(locale)}
              className="text-link pencil-link mt-2 text-2xl leading-tight"
            >
              {t.about.listeningLink}
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-12 lg:mt-16">
        <h3 data-reveal="rise" className="small-print text-accent">
          {t.about.pathHeading}
        </h3>
        <Timeline />
      </div>
    </section>
  )
}
