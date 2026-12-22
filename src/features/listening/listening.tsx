/**
 * Listening: what is on the turntable.
 *
 * On one side a pile of sleeves to go through by hand (`stack.tsx`), on the other the same
 * releases as a list. The two are one state: the release on top of the pile is the one that is
 * open in the list, and its colour lights the section.
 *
 * The list is made of native `<details>` that share a name, so only one is open at a time, the
 * keyboard works, and everything is in the page without JavaScript.
 */
import { useState } from 'react'

import { ExternalLink } from '#/components/external-link'
import { SECTION_CLASS, SECTION_HEAD_CLASS, SectionHeading } from '#/components/headings'
import { stopId, stopNumber } from '#/components/navigation'
import covers from '#/content/covers-manifest.json'
import { type Release, RELEASE_GROUPS, releases, releaseUrl } from '#/content/listening'
import { useTranslation } from '#/hooks/use-locale'
import { cssVars } from '#/lib/css-vars'
import { interpolateText } from '#/lib/interpolate'

import { SleeveStack } from './stack'

/** The copyright line published with each release. */
const CREDITS = new Map(Object.entries(covers).map(([slug, cover]) => [slug, cover.copyright]))

export function Listening() {
  const { t } = useTranslation()
  const [front, setFront] = useState(0)

  return (
    <section
      id={stopId('listening')}
      aria-labelledby="listening-heading"
      className={`${SECTION_CLASS} tinted`}
      style={cssVars({ '--tint': releases[front]?.tint ?? 'transparent' })}
    >
      <div className={SECTION_HEAD_CLASS}>
        <SectionHeading id="listening-heading" number={stopNumber('listening')} gloss="music">
          {t.listening.heading}
        </SectionHeading>
        <p
          data-reveal="rise"
          className="max-w-[46ch] text-xl leading-snug lg:pb-3 lg:text-2xl lg:leading-snug"
        >
          {t.listening.intro}
        </p>
      </div>

      <div className="mt-12 grid items-start gap-x-16 gap-y-14 lg:mt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div data-reveal="settle" className="px-3 lg:sticky lg:top-16 lg:pr-0 lg:pl-6">
          <div className="mx-auto max-w-[44rem]">
            <SleeveStack
              front={front}
              onNext={() => {
                setFront((front + 1) % releases.length)
              }}
            />
          </div>
        </div>

        <div>
          {RELEASE_GROUPS.map((group) => (
            <div key={group} className="not-first:mt-10">
              <h3 data-reveal="rise" className="small-print text-accent">
                {t.listening.groups[group]}
              </h3>
              <ul className="mt-2">
                {releases.map((release, index) =>
                  release.group === group ? (
                    <li key={release.slug} data-reveal="row" className="border-rule border-b">
                      <ReleaseItem
                        release={release}
                        open={index === front}
                        onOpen={() => {
                          setFront(index)
                        }}
                      />
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <p data-reveal="rise" className="text-ink-soft mt-14 max-w-[72ch] text-base leading-snug">
        {t.listening.rights}
      </p>
    </section>
  )
}

interface ReleaseItemProps {
  readonly release: Release
  readonly open: boolean
  readonly onOpen: () => void
}

function ReleaseItem({ release, open, onOpen }: ReleaseItemProps) {
  const { locale, t } = useTranslation()
  const credit = CREDITS.get(release.slug)

  return (
    <details
      name="releases"
      open={open}
      className="release group"
      onToggle={(event) => {
        if (event.currentTarget.open) onOpen()
      }}
    >
      <summary className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 py-4">
        <span>
          <span className="ease-kyu group-open:text-accent group-hover:text-accent text-3xl leading-tight font-[450] tracking-[-0.02em] transition-colors duration-(--dur-kyu) lg:text-4xl">
            {release.title}
          </span>
          <span className="mt-1 block text-lg">
            {release.artist}
            {release.originalTitle === undefined ? null : (
              <span lang="ja" aria-hidden="true" className="text-ink-soft ml-3 text-base">
                {release.originalTitle}
              </span>
            )}
          </span>
        </span>
        <span className="small-print text-ink-soft text-right">
          {release.favourite ? (
            <span className="text-accent block">{t.listening.favourite}</span>
          ) : null}
          {t.listening.kinds[release.kind]}, {release.year}
        </span>
      </summary>
      <div className="max-w-[54ch] pb-6">
        <p className="text-xl leading-snug italic">{release.note[locale]}</p>
        <p className="mt-3">{release.fact[locale]}</p>
        <p className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <ExternalLink href={releaseUrl(release)} className="text-link">
            {t.listening.view}
            <span className="sr-only">: {release.title}</span>
          </ExternalLink>
          {credit === undefined ? null : (
            <span className="text-ink-soft font-mono text-xs">
              {interpolateText(t.listening.credit, { line: credit })}
            </span>
          )}
        </p>
      </div>
    </details>
  )
}
