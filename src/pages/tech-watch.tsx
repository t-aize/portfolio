/**
 * The technology watch: one subject, followed over time, with its sources.
 *
 * This page is read by a jury as much as by a visitor, so it is the plainest of the site: a
 * question, a method, facts in order, a synthesis, and a numbered list of dated sources that
 * every fact points to. The content is data (`content/tech-watch.ts`); this file only lays it out.
 *
 * Layout: each part is a row, its heading on the left and its content on the right, the way
 * the colophon is set. Lists of dated facts keep a hairline between their rows, because they
 * are tables and a table is ruled.
 *
 * References: a small number in brackets after a fact is a link to the source of that number
 * at the bottom of the page. Its accessible name is "Source 3", not "3".
 */
import { ExternalLink } from '#/components/external-link'
import { PageHeader } from '#/components/headings'
import {
  conclusion,
  context,
  deadlines,
  figures,
  findings,
  method,
  question,
  sourceNumber,
  sources,
  standards,
  takeaways,
  type TechWatchEvent,
  timeline,
  updated,
  watchlist,
} from '#/content/tech-watch'
import { useTranslation } from '#/hooks/use-locale'
import { formatDate } from '#/lib/dates'
import { interpolateText } from '#/lib/interpolate'

/** A part of the page: heading on the left, content on the right. */
const PART = 'grid gap-x-12 gap-y-4 py-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-10'
const PART_HEADING = 'text-2xl lg:text-3xl'
/** A row of a dated list: the date, then the fact. */
const DATED_ROW =
  'border-rule grid gap-x-8 gap-y-1 border-b py-3 last:border-b-0 sm:grid-cols-[11rem_minmax(0,1fr)]'

export function TechWatchPage() {
  const { locale, t } = useTranslation()
  const headings = t.techWatch.headings

  return (
    <article>
      <PageHeader eyebrow={t.techWatch.eyebrow} title={t.techWatch.title} gloss="cipher" />
      <p className="small-print text-ink-soft">
        {interpolateText(t.techWatch.updated, { date: formatDate(updated, locale) })}
      </p>

      <section aria-labelledby="tech-watch-question" className={PART}>
        <h2 id="tech-watch-question" className={PART_HEADING}>
          {headings.question}
        </h2>
        <div>
          <p className="max-w-[40ch] text-3xl leading-[1.2] font-[450] tracking-[-0.015em] lg:text-[2.25rem]">
            {question[locale]}
          </p>
          <div className="mt-8 max-w-[58ch] space-y-5 text-lg md:max-w-none md:columns-2 md:gap-12">
            {context[locale].map((paragraph) => (
              <p key={paragraph} className="break-inside-avoid">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="tech-watch-method" data-reveal="row" className={PART}>
        <h2 id="tech-watch-method" className={PART_HEADING}>
          {headings.method}
        </h2>
        <div className="grid gap-x-12 gap-y-8 xl:grid-cols-2">
          <div className="max-w-[58ch] space-y-5 text-lg">
            {method[locale].map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div>
            <h3 className="small-print text-accent">{headings.watchlist}</h3>
            <ul className="mt-3">
              {watchlist.map((feed) => (
                <li key={feed.name} className="border-rule border-b py-3 last:border-b-0">
                  <ExternalLink href={feed.url} className="text-link">
                    {feed.name}
                  </ExternalLink>
                  <p className="text-ink-soft mt-1">{feed.role[locale]}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="tech-watch-standards" data-reveal="row" className={PART}>
        <h2 id="tech-watch-standards" className={PART_HEADING}>
          {headings.standards}
        </h2>
        <ul>
          {standards.map((standard) => (
            <li
              key={standard.name}
              className="border-rule grid gap-x-8 gap-y-1 border-b py-4 last:border-b-0 sm:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <div>
                <h3 className="text-2xl">{standard.name}</h3>
                <p className="small-print text-ink-soft mt-1">
                  {[standard.reference, standard.role[locale]]
                    .filter((part) => part !== undefined)
                    .join(', ')}
                </p>
              </div>
              <div>
                <p className="max-w-[58ch] text-lg">
                  {standard.text[locale]}
                  <References ids={standard.sources} />
                </p>
                <p className="small-print text-accent mt-2">{standard.status[locale]}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tech-watch-timeline" data-reveal="row" className={PART}>
        <h2 id="tech-watch-timeline" className={PART_HEADING}>
          {headings.timeline}
        </h2>
        <DatedList events={timeline} />
      </section>

      <section aria-labelledby="tech-watch-deadlines" data-reveal="row" className={PART}>
        <h2 id="tech-watch-deadlines" className={PART_HEADING}>
          {headings.deadlines}
        </h2>
        <DatedList events={deadlines} />
      </section>

      <section aria-labelledby="tech-watch-findings" data-reveal="row" className={PART}>
        <h2 id="tech-watch-findings" className={PART_HEADING}>
          {headings.findings}
        </h2>
        <div>
          <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
            {figures.map((figure) => (
              <li key={figure.label.en}>
                <p className="text-accent text-6xl leading-none font-[450] tracking-[-0.02em]">
                  {figure.value[locale]}
                </p>
                <p className="text-ink-soft mt-3 max-w-[30ch]">
                  {figure.label[locale]}
                  <References ids={figure.sources} />
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {findings.map((finding) => (
              <div key={finding.id}>
                <h3 className="max-w-[28ch] text-2xl leading-tight lg:text-3xl lg:leading-tight">
                  {finding.heading[locale]}
                </h3>
                <div className="mt-4 max-w-[58ch] space-y-4 text-lg">
                  {finding.paragraphs[locale].map((paragraph, index) => (
                    <p key={paragraph}>
                      {paragraph}
                      {index === finding.paragraphs[locale].length - 1 ? (
                        <References ids={finding.sources} />
                      ) : null}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-12 max-w-[44ch] text-3xl leading-[1.2] font-[450] tracking-[-0.015em]">
            {conclusion[locale]}
          </p>
        </div>
      </section>

      <section aria-labelledby="tech-watch-takeaways" data-reveal="row" className={PART}>
        <h2 id="tech-watch-takeaways" className={PART_HEADING}>
          {headings.takeaways}
        </h2>
        <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          {takeaways.map((takeaway) => (
            <li key={takeaway.heading.en}>
              <h3 className="text-2xl">{takeaway.heading[locale]}</h3>
              <p className="mt-2 max-w-[52ch] text-lg">
                {takeaway.text[locale]}
                <References ids={takeaway.sources} />
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tech-watch-sources" data-reveal="row" className={PART}>
        <div>
          <h2 id="tech-watch-sources" className={PART_HEADING}>
            {headings.sources}
          </h2>
          <p className="small-print text-ink-soft mt-3 max-w-[30ch] leading-relaxed">
            {t.techWatch.sourcesNote}
          </p>
        </div>
        <ol>
          {sources.map((source, index) => (
            <li
              key={source.id}
              id={`source-${index + 1}`}
              className="border-rule target:bg-surface/70 grid scroll-mt-8 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-b py-4 last:border-b-0"
            >
              <span aria-hidden="true" className="small-print text-accent pt-1">
                {index + 1}
              </span>
              <div>
                <p lang={sourceLanguage(source.url)}>
                  <ExternalLink href={source.url} className="text-link text-lg">
                    {source.title}
                  </ExternalLink>
                </p>
                <p className="small-print text-ink-soft mt-2">
                  {source.publisher}, {formatDate(source.date, locale)}
                </p>
                <p className="text-ink-soft mt-1 max-w-[58ch]">{source.note[locale]}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  )
}

/**
 * Language of a source's title, from where it is published: the French agency and the French
 * press write in French, everything else in the list is in English. Marking it lets a screen
 * reader pronounce the title correctly on the page of the other language.
 */
function sourceLanguage(url: string): 'fr' | 'en' {
  return /cyber\.gouv\.fr|lemondeinformatique\.fr/u.test(url) ? 'fr' : 'en'
}

interface DatedListProps {
  readonly events: readonly TechWatchEvent[]
}

/** Dated facts, one per row: the date in small print, then the fact and its sources. */
function DatedList({ events }: DatedListProps) {
  const { locale } = useTranslation()

  return (
    <ol>
      {events.map((event) => (
        <li key={`${event.date}:${event.text.en}`} className={DATED_ROW}>
          <p className="small-print text-ink-soft pt-1">
            <time dateTime={event.date}>{formatDate(event.date, locale)}</time>
          </p>
          <p className="max-w-[62ch] text-lg">
            {event.text[locale]}
            <References ids={event.sources} />
          </p>
        </li>
      ))}
    </ol>
  )
}

interface ReferencesProps {
  /** Ids of the sources of the fact, as listed in `content/tech-watch.ts`. */
  readonly ids: readonly string[]
}

/** The sources of a fact: bracketed numbers, each a link to its entry in the list. */
function References({ ids }: ReferencesProps) {
  const { t } = useTranslation()
  const numbers = ids.map((id) => sourceNumber(id)).toSorted((a, b) => a - b)

  return (
    <span className="small-print ml-1.5 whitespace-nowrap">
      {numbers.map((number) => {
        return (
          <a
            key={number}
            href={`#source-${number}`}
            aria-label={interpolateText(t.techWatch.sourceReference, { number })}
            className="text-accent ease-kyu hover:text-ink px-0.5 transition-colors duration-(--dur-kyu)"
          >
            [{number}]
          </a>
        )
      })}
    </span>
  )
}
