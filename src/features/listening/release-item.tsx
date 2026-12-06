/**
 * One record of the shelf: the object, and what there is to say about it.
 *
 * The object is a button. Pressing it opens the record (the disc slides out of its sleeve, or
 * the case opens on its disc) and reveals the rest of the text beside it: a sentence of Tom's,
 * what is known about the release, the credit, the link to it. This is a plain disclosure: `aria-expanded` on the
 * button, `aria-controls` pointing at the revealed block, Enter and Space to toggle, Escape to
 * close. Each record opens on its own: several can be out at once, like on a real table.
 *
 * Title and artist are always visible and in the prerendered HTML. Without JavaScript the
 * hidden block is not hidden at all (see the end of `design/objects.css`).
 */
import { type KeyboardEvent, type MouseEvent, useCallback, useEffect, useState } from 'react'

import { ExternalLink } from '#/components/external-link'
import covers from '#/content/covers-manifest.json'
import { coverPath, etchingOf, formatOf, type Release, releaseUrl } from '#/content/listening'
import { trackNumber } from '#/content/projects'
import { recordOpened } from '#/features/discoveries/memory'
import { useTranslation } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'

import { RecordObject, StarIcon } from './record-object'
import {
  endsDrag,
  onObjectPointerDown,
  onObjectPointerEnd,
  onObjectPointerLeave,
  onObjectPointerMove,
} from './tilt'

/** What the cover fetch recorded about each release, by slug. */
const MANIFEST: Readonly<Record<string, { readonly copyright: string } | undefined>> = covers

interface ReleaseItemProps {
  readonly release: Release
  /** Position on the shelf, from 0. Printed as "01" for the first. */
  readonly index: number
}

export function ReleaseItem({ release, index }: ReleaseItemProps) {
  const { locale, t } = useTranslation()
  const [open, setOpen] = useState(false)
  const toggle = useCallback((event: MouseEvent<HTMLElement>) => {
    // A finger that turned the record and lifted is not a press (see tilt.ts).
    if (endsDrag(event.currentTarget)) return
    setOpen((value) => !value)
  }, [])
  const closeOnEscape = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') setOpen(false)
  }, [])

  // Remembered by the browser: an opened record stamps the card under the shelf.
  useEffect(() => {
    if (open) recordOpened(release.slug)
  }, [open, release.slug])

  const format = formatOf(release.year)
  const detailsId = `release-${release.slug}`
  const copyright = MANIFEST[release.slug]?.copyright

  return (
    <li
      data-open={open ? '' : undefined}
      className="release grid items-center gap-x-8 gap-y-6 py-6 md:grid-cols-[auto_1fr] lg:gap-x-10 xl:group-data-[shelf=row]/shelf:grid-cols-1 xl:group-data-[shelf=row]/shelf:items-start xl:group-data-[shelf=row]/shelf:gap-y-14"
    >
      <button
        type="button"
        data-format={format}
        aria-expanded={open}
        aria-controls={detailsId}
        aria-label={interpolateText(t.listening.open[format], {
          title: release.title,
          artist: release.artist,
        })}
        onClick={toggle}
        onKeyDown={closeOnEscape}
        onPointerDown={onObjectPointerDown}
        onPointerMove={onObjectPointerMove}
        onPointerUp={onObjectPointerEnd}
        onPointerCancel={onObjectPointerEnd}
        onPointerLeave={onObjectPointerLeave}
        data-reveal="settle"
        className="object outline-offset-8"
      >
        <RecordObject
          release={release}
          format={format}
          cover={coverPath(release.slug)}
          index={index}
          kindLabel={t.listening.kinds[release.kind]}
          note={release.note[locale]}
          credit={copyright}
          etching={etchingOf(release)}
        />
      </button>

      <div data-reveal="rise">
        <p className="small-print text-ink-soft flex gap-5">
          <span className="text-accent">{trackNumber(index)}</span>
          {/* What the release is, not what the drawing is: a single or an album, and its year. */}
          <span>{t.listening.kinds[release.kind]}</span>
          <span>{release.year}</span>
          {release.favourite ? (
            <span className="text-accent inline-flex items-center gap-1.5">
              <StarIcon className="size-3" />
              {t.listening.favourite}
            </span>
          ) : null}
        </p>
        {/* Titles and names are proper nouns: they keep their own language. */}
        <h4 className="mt-2 text-3xl font-[450] tracking-[-0.02em] lg:text-5xl xl:group-data-[shelf=row]/shelf:text-4xl">
          {release.title}
        </h4>
        {release.originalTitle === undefined ? null : (
          <p lang="ja" className="text-ink-soft mt-1 text-lg">
            {release.originalTitle}
          </p>
        )}
        <p className="text-ink-soft mt-1 text-xl">
          {release.artist}
          {release.originalArtist === undefined ? null : (
            <span lang="ja" className="ml-3 text-base lg:text-lg">
              {release.originalArtist}
            </span>
          )}
        </p>

        <div id={detailsId} className="release-more max-w-[42ch]">
          <div className="space-y-3 pt-4">
            <p className="text-lg leading-snug">{release.note[locale]}</p>
            {/* What is known about the release: also what is scratched on the disc, in full. */}
            <p className="text-ink-soft leading-snug">{release.fact[locale]}</p>
            {copyright === undefined ? null : (
              <p className="small-print text-ink-soft leading-relaxed">
                {interpolateText(t.listening.credit, { line: copyright })}
              </p>
            )}
            <p className="small-print">
              <ExternalLink href={releaseUrl(release)} className="text-link">
                {t.listening.view}
                <span className="sr-only">
                  : {release.title}, {release.artist}
                </span>
              </ExternalLink>
            </p>
          </div>
        </div>
      </div>
    </li>
  )
}
