import { useEffect } from 'react'

/**
 * The listening shelf: the showpiece of the journey.
 *
 * A few records, each shown as the object it was when it came out: vinyl before 1990, compact
 * disc after (`formatOf`). They are grouped the way Tom talks about them: what is on repeat
 * right now, then what he always comes back to.
 *
 * The shelf is short on purpose. Every record has all the room it needs to open: a row of its
 * own, or a third of a wide screen when a group holds several compact discs. A grid of
 * thumbnails would have turned objects back into pictures.
 *
 * Only artwork is shown, never audio. The section ends with whose artwork it is, and with a
 * stamp card that fills as the records are opened. A full card brings out one more record,
 * which is not in the prerendered page at all (`stamp-card.tsx`).
 */
import {
  SECTION_CLASS,
  SECTION_HEAD_CLASS,
  SectionGloss,
  SectionHeading,
} from '#/components/headings'
import { stopId, stopNumber } from '#/components/navigation'
import { formatOf, promoRelease, type Release, shelfReleases } from '#/content/listening'
import { hasOpenedAll, useMemory } from '#/features/discoveries/memory'
import { useTranslation } from '#/hooks/use-locale'
import { watchReveals } from '#/motion/reveal'

import { ReleaseItem } from './release-item'
import { StampCard } from './stamp-card'

const GROUPS = ['on-repeat', 'returning'] as const satisfies readonly Release['group'][]

/** Each release with its position on the whole shelf, so numbers run on across the groups. */
const NUMBERED = shelfReleases.map((release, index) => ({ release, index }))

/** The records that count for the stamp card: all those everyone sees. */
const SLUGS = shelfReleases.map((release) => release.slug)

/**
 * Whether the records of a group stand side by side on a wide screen. Several compact discs
 * do: an open jewel case fits a third of the page. A vinyl record needs the width of a row to
 * slide out of its sleeve, and a record alone has no neighbour to stand beside.
 */
export function standsInRow(group: readonly Pick<Release, 'year'>[]): boolean {
  return group.length > 1 && group.every((release) => formatOf(release.year) === 'cd')
}

const IN_ROW = {
  'on-repeat': standsInRow(shelfReleases.filter((release) => release.group === 'on-repeat')),
  returning: standsInRow(shelfReleases.filter((release) => release.group === 'returning')),
} as const satisfies Record<(typeof GROUPS)[number], boolean>

export function Shelf() {
  const { t } = useTranslation()
  const memory = useMemory()
  const unlocked = hasOpenedAll(memory, SLUGS)

  // The hidden record arrives after the page was scanned for reveals: scan again for it.
  useEffect(() => (unlocked ? watchReveals() : undefined), [unlocked])

  return (
    <section id={stopId('listening')} aria-labelledby="listening-heading" className={SECTION_CLASS}>
      <SectionGloss term="music" />
      <div className={SECTION_HEAD_CLASS}>
        <SectionHeading id="listening-heading" number={stopNumber('listening')}>
          {t.listening.heading}
        </SectionHeading>
        <p
          data-reveal="rise"
          className="max-w-[40ch] text-xl leading-snug lg:pb-3 lg:text-2xl lg:leading-snug"
        >
          {t.listening.intro}
        </p>
      </div>

      {GROUPS.map((group) => (
        <div key={group} className="mt-10 lg:mt-14">
          <h3 data-reveal="rise" className="small-print text-accent">
            {t.listening.groups[group]}
          </h3>
          {/* Side by side on a wide screen when the group allows it (standsInRow). */}
          <ol
            data-shelf={IN_ROW[group] ? 'row' : undefined}
            className="group/shelf data-[shelf=row]:xl:grid data-[shelf=row]:xl:grid-cols-3 data-[shelf=row]:xl:gap-x-10"
          >
            {NUMBERED.filter(({ release }) => release.group === group).map(({ release, index }) => (
              <ReleaseItem key={release.slug} release={release} index={index} />
            ))}
          </ol>
        </div>
      ))}

      {/* Not in the prerendered page, and absent until every record above has been opened. */}
      {unlocked && promoRelease !== undefined ? (
        <div className="promo-arrives mt-10 lg:mt-14">
          <h3 className="small-print text-accent">{t.listening.groups.promo}</h3>
          <ol>
            <ReleaseItem release={promoRelease} index={NUMBERED.length} />
          </ol>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
        {/* Whose artwork this is, and how to have it removed. */}
        <p data-reveal="rise" className="small-print text-ink-soft max-w-[70ch] leading-relaxed">
          {t.listening.rights}
        </p>
        <StampCard slugs={SLUGS} opened={memory.opened} />
      </div>
    </section>
  )
}
