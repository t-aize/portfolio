/**
 * The tracklist: the catalogue of projects, laid out like the back of a record sleeve.
 *
 * One row per project, in four columns on a wide screen: track number, title, a sentence,
 * then the small print (stack, year, state). The hairline between two rows is the one rule
 * the page keeps: a tracklist is a ruled list. The whole row is clickable, yet there is a single link per row (the title, stretched
 * over the row with a pseudo-element), so a screen reader hears "WYCK, link" once and not five
 * times.
 *
 * How it answers:
 * - Under a mouse, the letters of the title swell where the cursor is, a tag trails the cursor,
 *   and the other rows step back (`pointer.ts`, section 5 of `design/motion.css`).
 * - With the keyboard, focus swells the whole title, and the arrows, or `j` and `k`, move
 *   through the tracks like the selector of a player (`lib/list-navigation.ts`).
 * - By touch, nothing moves until the tap, which opens the project.
 *
 * A second, shorter list follows: other projects that have no page of their own
 * (`content/projects/others.ts`).
 *
 * Each title carries a `view-transition-name` built from its slug. The project page gives the
 * same name to its heading, so the browser carries the title from the list to the page.
 */
import { Link } from '@tanstack/react-router'
import type { KeyboardEvent } from 'react'

import { projects, trackNumber } from '#/content/projects'
import { otherProjects } from '#/content/projects/others'
import type { Project } from '#/content/schema'
import { useTranslation } from '#/hooks/use-locale'
import { cssVars } from '#/lib/css-vars'
import { moveFocusInList } from '#/lib/list-navigation'

import { onTracklistPointerLeave, onTracklistPointerMove } from './pointer'
import { trackParams, trackTitleStyle } from './track'

/** Marks the list and the link of each row, for the keyboard navigation. */
const LIST_SELECTOR = 'ol[data-tracklist]'
const TRACK_SELECTOR = 'a[data-track]'

function moveBetweenTracks(event: KeyboardEvent<HTMLElement>): void {
  moveFocusInList(event, LIST_SELECTOR, TRACK_SELECTOR)
}

/** What the tag says about a project: its year and the first two items of its stack. */
function tagText(project: Project): string {
  return [project.year, ...project.stack.slice(0, 2)].join(', ')
}

export function Tracklist() {
  const { locale, t } = useTranslation()

  return (
    <div onPointerMove={onTracklistPointerMove} onPointerLeave={onTracklistPointerLeave}>
      <ol data-tracklist className="tracklist mt-8 lg:mt-12">
        {projects.map((project, index) => (
          <li
            key={project.slug}
            data-track-row
            data-reveal="row"
            data-tag={tagText(project)}
            className="track group border-rule relative grid grid-cols-[2.25rem_1fr] gap-x-3 gap-y-2 border-b py-5 last:border-b-0 lg:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,22rem)_13rem] lg:items-center lg:gap-x-6 lg:py-6"
          >
            <span
              aria-hidden="true"
              className="small-print text-ink-soft ease-kyu group-focus-within:text-accent group-hover:text-accent pt-[1.1em] transition-colors duration-(--dur-kyu) lg:pt-0"
            >
              {trackNumber(index)}
            </span>

            <h3 className="text-5xl lg:text-[clamp(3rem,5vw,4.5rem)]">
              <Link
                data-track
                to="/{-$locale}/catalogue/$slug"
                params={trackParams(locale, project.slug)}
                onKeyDown={moveBetweenTracks}
                className="outline-offset-8 after:absolute after:inset-0"
              >
                <span className="track-title inline-block" style={trackTitleStyle(project.slug)}>
                  <TrackLetters title={project.title} />
                </span>
              </Link>
            </h3>
            <p className="col-start-2 max-w-[46ch] text-xl leading-snug lg:col-start-3">
              {project.summary[locale]}
            </p>

            <p className="small-print text-ink-soft col-start-2 lg:col-start-4 lg:text-right lg:leading-relaxed">
              <span className="block">{project.stack.join(', ')}</span>
              <span className="block">
                {project.year}, {t.project.statuses[project.status]}
              </span>
            </p>
          </li>
        ))}
      </ol>

      {/* Projects without a page: they are text, not links, and are not numbered as tracks. */}
      <div data-other-projects className="mt-10 lg:mt-12">
        <h3 data-reveal="rise" className="small-print text-accent">
          {t.home.otherProjects}
        </h3>
        <ul className="mt-2">
          {otherProjects.map((track) => (
            <li
              key={track.id}
              data-reveal="row"
              className="border-rule grid grid-cols-[2.25rem_1fr] gap-x-3 gap-y-2 border-b py-5 last:border-b-0 lg:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,22rem)_13rem] lg:items-center lg:gap-x-6 lg:py-6"
            >
              {/* A step below the tracks above, not a footnote: no number and no page tell them apart. */}
              <p className="col-start-2 text-4xl lg:text-[clamp(2.5rem,4vw,3.5rem)]">
                {track.title}
              </p>
              <p className="col-start-2 max-w-[46ch] text-xl leading-snug lg:col-start-3">
                {track.summary[locale]}
              </p>
              <p className="small-print text-ink-soft col-start-2 lg:col-start-4 lg:text-right lg:leading-relaxed">
                {track.stack.join(', ')}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Follows the cursor (pointer.ts). Its content is also printed in each row. */}
      <p
        aria-hidden="true"
        data-track-tag
        className="track-tag small-print bg-ink text-paper flex items-center gap-4 px-3 py-2"
      >
        <span data-track-tag-text />
        <span className="opacity-60">{t.home.open}</span>
      </p>
    </div>
  )
}

/** Splits a title into what a reader calls letters, accents and joined characters included. */
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

interface Letter {
  readonly character: string
  readonly index: number
}

/**
 * A title as individually weighted letters.
 *
 * Same contract as `motion/split-text.tsx`: assistive technology gets the title once, whole,
 * and the split copy is hidden from it. Spaces stay plain text so the title can still wrap.
 */
function TrackLetters({ title }: { readonly title: string }) {
  const letters: Letter[] = Array.from(graphemes.segment(title), ({ segment }, index) => ({
    character: segment,
    index,
  }))

  return (
    <>
      <span className="sr-only">{title}</span>
      <span aria-hidden="true">
        {letters.map((letter) =>
          letter.character === ' ' ? (
            ' '
          ) : (
            <span
              key={letter.index}
              data-letter
              className="track-letter"
              style={cssVars({ '--letter-index': letter.index })}
            >
              {letter.character}
            </span>
          ),
        )}
      </span>
    </>
  )
}
