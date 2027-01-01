/**
 * The catalogue of projects.
 *
 * The first three are shown in full: the title, what the project is and what it is made of, with
 * a demonstration to handle, across the page for the first one and on one side for the others. The next ones are rows of a tracklist, and
 * their demonstration follows the pointer as a picture (`preview.tsx`). It is one ordered list:
 * the difference is only in the room each one gets.
 *
 * The title of a project is the link to its page, stretched over its text with a pseudo-element,
 * so a screen reader hears "Wyck, link" once. Above that surface sits one more link, to the
 * source code; a private project says that it is private, in the same place.
 *
 * How it answers:
 * - Under a mouse, the letters of the title swell where the cursor is (`pointer.ts`).
 * - Pointing at a tool leaves lit only the projects made with it.
 * - With the keyboard, focus swells the whole title, and the arrows, or `j` and `k`, move
 *   through the projects like the selector of a player (`lib/list-navigation.ts`).
 *
 * A second, shorter list follows: other projects that have no page of their own
 * (`content/projects/others.ts`).
 *
 * Each title carries a `view-transition-name` built from its slug. The project page gives the
 * same name to its heading, so the browser carries the title from the list to the page.
 */
import { Link } from '@tanstack/react-router'
import { ArrowRight, Lock } from 'lucide-react'
import { motion } from 'motion/react'
import { type KeyboardEvent, useState } from 'react'

import { ExternalLink } from '#/components/external-link'
import { GitHubIcon } from '#/components/icons'
import { projects, trackNumber } from '#/content/projects'
import { otherProjects } from '#/content/projects/others'
import type { Project } from '#/content/schema'
import { ProjectFigure } from '#/features/figures/project-figure'
import { useTranslation } from '#/hooks/use-locale'
import { cssVars } from '#/lib/css-vars'
import { interpolateText } from '#/lib/interpolate'
import { moveFocusInList } from '#/lib/list-navigation'

import { onTracklistPointerLeave, onTracklistPointerMove } from './pointer'
import { PreviewCard, usePreview } from './preview'
import { trackParams, trackTitleStyle } from './track'

/** Marks the list and the link of each project, for the keyboard navigation. */
const LIST_SELECTOR = 'ol[data-tracklist]'
const TRACK_SELECTOR = 'a[data-track]'

/** Projects shown with their demonstration. The others are rows. */
const FEATURED = 3

const ROW =
  'border-rule grid grid-cols-[2.25rem_1fr] gap-x-3 gap-y-2 border-b py-5 last:border-b-0 lg:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,24rem)_13rem] lg:items-center lg:gap-x-6 lg:py-6'

function moveBetweenTracks(event: KeyboardEvent<HTMLElement>): void {
  moveFocusInList(event, LIST_SELECTOR, TRACK_SELECTOR)
}

export function Tracklist() {
  const { locale, t } = useTranslation()
  const [tool, setTool] = useState<string>()
  const preview = usePreview()

  return (
    <div onPointerMove={onTracklistPointerMove} onPointerLeave={onTracklistPointerLeave}>
      <ol data-tracklist className="tracklist mt-10 lg:mt-16">
        {projects.map((project, index) =>
          index < FEATURED ? (
            <Feature
              key={project.slug}
              project={project}
              index={index}
              tool={tool}
              onTool={setTool}
            />
          ) : (
            <motion.li
              key={project.slug}
              data-swell
              data-reveal="row"
              data-dim={isDimmed(project, tool)}
              className={`track track-row group relative ${ROW}`}
              {...preview.over(project.slug)}
            >
              <TrackNumber index={index} />
              <h3 className="text-5xl lg:text-[clamp(3rem,5vw,4.5rem)]">
                <TrackLink project={project} />
              </h3>
              <p className="col-start-2 max-w-[46ch] text-xl leading-snug lg:col-start-3">
                {project.summary[locale]}
              </p>
              <p className="small-print text-ink-soft col-start-2 lg:col-start-4 lg:text-right lg:leading-relaxed">
                <span className="block">{project.stack.join(', ')}</span>
                <span className="block">
                  {project.year}, {t.project.statuses[project.status]}
                </span>
                <SourceLink project={project} className="mt-2 lg:ml-auto" />
              </p>
            </motion.li>
          ),
        )}
      </ol>

      {/* Projects without a page: they are text, not links, and are not numbered as tracks. */}
      <div data-other-projects className="mt-10 lg:mt-12">
        <h3 data-reveal="rise" className="small-print text-accent">
          {t.home.otherProjects}
        </h3>
        <ul className="mt-2">
          {otherProjects.map((track) => (
            <li key={track.id} data-reveal="row" className={ROW}>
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

      <PreviewCard preview={preview} />
    </div>
  )
}

/** Present on the projects that do not use the tool being pointed at. */
function isDimmed(project: Project, tool: string | undefined): '' | undefined {
  return tool === undefined || project.stack.includes(tool) ? undefined : ''
}

interface FeatureProps {
  readonly project: Project
  readonly index: number
  readonly tool: string | undefined
  readonly onTool: (tool: string | undefined) => void
}

/**
 * A project with its demonstration. The first one takes the whole width, with its text over it;
 * the next ones have it on one side, then on the other.
 */
function Feature({ project, index, tool, onTool }: FeatureProps) {
  const { locale, t } = useTranslation()
  const wide = index === 0
  const mirrored = index % 2 === 0

  return (
    <li
      data-swell
      data-dim={isDimmed(project, tool)}
      className="track border-rule grid items-center gap-x-14 gap-y-8 border-b pb-14 not-first:pt-14 lg:grid-cols-12 lg:pb-20 lg:not-first:pt-20"
    >
      <div
        data-reveal="row"
        className={`group relative ${
          wide
            ? 'grid gap-x-14 lg:col-span-12 lg:grid-cols-2 lg:items-end'
            : `lg:col-span-5 ${mirrored ? 'lg:order-2' : ''}`
        }`}
      >
        <div>
          <p className="flex items-baseline gap-4">
            <TrackNumber index={index} />
            <span className="small-print text-ink-soft">
              {project.year}, {t.project.statuses[project.status]}
            </span>
          </p>
          <h3
            className={`mt-3 leading-[0.95] ${
              wide ? 'text-[clamp(5rem,16vw,15rem)]' : 'text-[clamp(4rem,9vw,8.5rem)]'
            }`}
          >
            <TrackLink project={project} />
          </h3>
        </div>
        <div>
          <p className="mt-5 max-w-[36ch] text-xl leading-snug lg:text-2xl lg:leading-snug">
            {project.summary[locale]}
          </p>
          <ul className="relative z-10 mt-6 flex w-fit flex-wrap gap-x-5 gap-y-1">
            {project.stack.map((name) => (
              <motion.li
                key={name}
                className="tool"
                data-on={name === tool ? '' : undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') onTool(name)
                }}
                onPointerLeave={() => {
                  onTool(undefined)
                }}
              >
                {name}
              </motion.li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
            <p
              aria-hidden="true"
              className="group-hover:text-accent ease-kyu flex items-center gap-3 text-xl italic transition-colors duration-(--dur-kyu)"
            >
              {t.home.readMore}
              <StepArrow />
            </p>
            <SourceLink project={project} className="small-print text-ink-soft" />
          </div>
        </div>
      </div>
      <div
        data-reveal="settle"
        className={`min-w-0 ${
          wide ? 'lg:col-span-12' : `lg:col-span-7 ${mirrored ? 'lg:order-1' : ''}`
        }`}
      >
        <ProjectFigure slug={project.slug} />
      </div>
    </li>
  )
}

interface SourceLinkProps {
  readonly project: Project
  readonly className: string
}

/** The way to the code, over the stretched link of the title. In words when there is none. */
function SourceLink({ project, className }: SourceLinkProps) {
  const { t } = useTranslation()
  const { repository, title } = project

  return (
    <span className={`flex w-fit items-center gap-2 ${className}`}>
      {repository === undefined ? (
        <>
          <Lock className="size-4 shrink-0" strokeWidth={1.5} />
          {t.project.privateRepository}
        </>
      ) : (
        <>
          <GitHubIcon className="text-ink size-4.5 shrink-0" />
          <ExternalLink href={repository} className="text-link text-ink relative z-10 py-1">
            <span aria-hidden="true">{t.project.code}</span>
            <span className="sr-only">{interpolateText(t.project.codeOf, { title })}</span>
          </ExternalLink>
        </>
      )}
    </span>
  )
}

function TrackNumber({ index }: { readonly index: number }) {
  return (
    <span
      aria-hidden="true"
      className="small-print text-ink-soft ease-kyu group-focus-within:text-accent group-hover:text-accent transition-colors duration-(--dur-kyu)"
    >
      {trackNumber(index)}
    </span>
  )
}

/** The link to the page of a project: its title, stretched over the block that is about it. */
function TrackLink({ project }: { readonly project: Project }) {
  const { locale } = useTranslation()

  return (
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
  )
}

/** An arrow that steps forward when its block is pointed at. */
function StepArrow() {
  return (
    <ArrowRight
      className="ease-jo size-7 -translate-x-3 transition-transform duration-(--dur-ha) group-hover:translate-x-0"
      strokeWidth={1.25}
    />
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
 * Assistive technology gets the title once, whole, and the split copy is hidden from it. Spaces stay plain text so the title can still wrap.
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
