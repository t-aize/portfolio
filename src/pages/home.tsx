/**
 * The home page: the whole journey, in one read.
 *
 * It is laid out like a record being played, and scrolls like one plays: the cover, the tracks
 * (the catalogue of projects), the liner notes, what is on the turntable, and finally the way
 * out, which is the footer every page shares. The spine on the left edge follows along.
 *
 * Each stop is a `<section>` with its own heading, so the journey is also a plain, navigable
 * document outline for anyone who does not see it.
 */
import {
  SECTION_CLASS,
  SECTION_HEAD_CLASS,
  SectionGloss,
  SectionHeading,
} from '#/components/headings'
import { stopId, stopNumber } from '#/components/navigation'
import { Cover } from '#/features/cover/cover'
import { LinerNotes } from '#/features/liner-notes/liner-notes'
import { Shelf } from '#/features/listening/shelf'
import { Tracklist } from '#/features/tracklist/tracklist'
import { useTranslation } from '#/hooks/use-locale'

export function HomePage() {
  const { t } = useTranslation()

  return (
    <>
      <Cover />

      <section
        id={stopId('catalogue')}
        aria-labelledby="catalogue-heading"
        className={SECTION_CLASS}
      >
        <SectionGloss term="works" />
        <div className={SECTION_HEAD_CLASS}>
          <SectionHeading id="catalogue-heading" number={stopNumber('catalogue')}>
            {t.home.catalogueHeading}
          </SectionHeading>
          <p
            data-reveal="rise"
            className="max-w-[40ch] text-xl leading-snug lg:pb-3 lg:text-2xl lg:leading-snug"
          >
            {t.home.catalogueIntro}
          </p>
        </div>
        <Tracklist />
      </section>

      <LinerNotes />
      <Shelf />
    </>
  )
}
