import { useEffect, useState } from 'react'

/**
 * The listening section: the music Tom listens to, drawn as records.
 *
 * A few releases, each drawn as the object it would have been when it came out: vinyl before
 * 1990, compact disc after (`formatOf`). They are grouped the way Tom talks about them: what
 * is on repeat right now, then what he always comes back to.
 *
 * The section is dense on purpose. On a wide screen the compact discs stand side by side, and
 * the second band holds the album on two thirds and, in the last third, the stamp card. The
 * details of a release take no room until it is opened.
 *
 * Only artwork is shown, never audio. The stamp card fills as the records are opened. When it
 * is full it says so, leaves, and a hidden track takes its place, which is not in the
 * prerendered page at all. Both are remembered by the browser (`discoveries/memory.ts`): a
 * visitor who filled the card finds the track there on the next visit, and no card.
 */
import {
  SECTION_CLASS,
  SECTION_HEAD_CLASS,
  SectionGloss,
  SectionHeading,
} from '#/components/headings'
import { stopId, stopNumber } from '#/components/navigation'
import { formatOf, promoRelease, type Release, shelfReleases } from '#/content/listening'
import { hasOpenedAll, readMemory, useMemory } from '#/features/discoveries/memory'
import { useTranslation } from '#/hooks/use-locale'
import { watchReveals } from '#/motion/reveal'

import { ReleaseItem } from './release-item'
import { StampCard } from './stamp-card'

type ShownGroup = Exclude<Release['group'], 'promo'>

/** Each release with its position on the whole shelf, so numbers run on across the groups. */
const NUMBERED = shelfReleases.map((release, index) => ({ release, index }))

/** The records that count for the stamp card: all those everyone sees. */
const SLUGS = shelfReleases.map((release) => release.slug)

/**
 * How long a full card stays before it leaves, and how long leaving takes, in milliseconds.
 * The first is mirrored in `design/discoveries.css` (`--stamp-card-stay`).
 */
export const CARD_STAY_MS = 2600
const CARD_LEAVE_MS = 900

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
} as const satisfies Record<ShownGroup, boolean>

export function Shelf() {
  const { t } = useTranslation()
  const memory = useMemory()
  const unlocked = hasOpenedAll(memory, SLUGS)
  // Read once, from the browser: a visitor who comes back with a full card never sees it.
  const [startedFull] = useState(() => hasOpenedAll(readMemory(), SLUGS))
  const [cardGone, setCardGone] = useState(false)
  const leaving = unlocked && !startedFull && !cardGone
  const trackOut = unlocked && (startedFull || cardGone)

  // A card filled during this visit stays long enough to be read, then is taken away.
  useEffect(() => {
    if (!leaving) return undefined
    const timer = setTimeout(() => {
      setCardGone(true)
    }, CARD_STAY_MS + CARD_LEAVE_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [leaving])

  // The hidden track arrives after the page was scanned for reveals: scan again for it.
  useEffect(() => (trackOut ? watchReveals() : undefined), [trackOut])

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

      <ShelfGroup group="on-repeat" className="mt-6 lg:mt-8" />

      {/* The album on two thirds, and in the last third the card, then the hidden track. */}
      <div className="mt-2 grid gap-x-10 gap-y-4 xl:grid-cols-3">
        <ShelfGroup group="returning" className="xl:col-span-2" />
        {/* Not in the prerendered page, and absent until every record has been opened. */}
        {trackOut && promoRelease !== undefined ? (
          <div className="promo-arrives">
            <h3 className="small-print text-accent">{t.listening.groups.promo}</h3>
            <ol data-shelf="row" className="group/shelf">
              <ReleaseItem release={promoRelease} index={NUMBERED.length} />
            </ol>
          </div>
        ) : null}
        {trackOut ? null : (
          <div className="pt-2 pb-6 xl:self-end xl:justify-self-end">
            <StampCard slugs={SLUGS} opened={memory.opened} leaving={leaving} />
          </div>
        )}
      </div>

      {/* Whose artwork this is, and how to have it removed. */}
      <p data-reveal="rise" className="small-print text-ink-soft mt-4 max-w-[70ch] leading-relaxed">
        {t.listening.rights}
      </p>
    </section>
  )
}

interface ShelfGroupProps {
  readonly group: ShownGroup
  readonly className: string
}

/** One group of releases under its heading. */
function ShelfGroup({ group, className }: ShelfGroupProps) {
  const { t } = useTranslation()

  return (
    <div className={className}>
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
  )
}
