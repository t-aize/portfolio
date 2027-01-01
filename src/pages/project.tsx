/**
 * A project page: one track of the catalogue, played in full.
 *
 * Structure: where the project sits ("Projets / 02 sur 06"), its title, one sentence and the small
 * print (year, state, stack, source); the demonstration of the project, large; then the text,
 * in short parts with their heading on the side: words, and when there are some the drawing of
 * the architecture, the choices and the measures. A public project then says which files to open
 * first. The page ends with the previous and next projects.
 *
 * The title carries the same `view-transition-name` as its row in the tracklist: arriving from
 * the list, the title travels here instead of fading.
 *
 * A project without a public repository says so in words. There is no disabled link and no
 * "coming soon" button: a private project is simply described.
 */
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { ExternalLink } from '#/components/external-link'
import { GitHubIcon } from '#/components/icons'
import { stopId } from '#/components/navigation'
import { projects, type Track } from '#/content/projects'
import type { CodeLink, Passage, Project } from '#/content/schema'
import { profileHandle } from '#/content/site'
import { Diagram } from '#/features/architecture/diagram'
import { ProjectFigure } from '#/features/figures/project-figure'
import { trackParams, trackTitleStyle } from '#/features/tracklist/track'
import { useTranslation } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'
import { localeParams } from '#/lib/locale'

interface ProjectPageProps {
  readonly track: Track
}

export function ProjectPage({ track }: ProjectPageProps) {
  const { locale, t } = useTranslation()
  const { project, number, previous, next } = track
  const total = String(projects.length).padStart(2, '0')

  return (
    <article>
      <header className="pt-12 pb-8 lg:pt-16 lg:pb-10">
        <p className="small-print text-ink-soft">
          <Link
            to="/{-$locale}"
            params={localeParams(locale)}
            hash={stopId('catalogue')}
            className="ease-kyu hover:text-ink transition-colors duration-(--dur-kyu)"
          >
            {t.nav.catalogue}
          </Link>
          <span aria-hidden="true" className="text-accent mx-3">
            /
          </span>
          {interpolateText(t.project.track, { number, total })}
        </p>
        <h1 className="mt-6 text-[clamp(3.75rem,1rem+10vw,11rem)] leading-[0.92]">
          <span className="track-title inline-block" style={trackTitleStyle(project.slug)}>
            {project.title}
          </span>
        </h1>
        <div className="mt-8 grid gap-x-16 gap-y-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <p className="arrive max-w-[36ch] text-2xl leading-snug [--at:0.5] lg:text-3xl lg:leading-snug">
            {project.summary[locale]}
          </p>
          <dl className="arrive small-print grid grid-cols-[6rem_1fr] items-baseline gap-x-4 gap-y-3 [--at:0.75]">
            <dt className="text-ink-soft">{t.project.year}</dt>
            <dd>
              {project.year}, {t.project.statuses[project.status]}
            </dd>

            <dt className="text-ink-soft">{t.project.stack}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 tracking-normal normal-case">
                {project.stack.map((technology) => (
                  <li key={technology} className="tool">
                    {technology}
                  </li>
                ))}
              </ul>
            </dd>

            <dt className="text-ink-soft">{t.project.source}</dt>
            <dd>
              {project.repository === undefined ? (
                <span className="tracking-[0.08em] normal-case">{t.project.privateRepository}</span>
              ) : (
                <span className="flex items-center gap-2.5 font-serif text-xl tracking-normal normal-case">
                  <GitHubIcon className="size-5 shrink-0" />
                  <ExternalLink href={project.repository} className="text-link">
                    <span className="sr-only">{t.project.viewRepository}: </span>
                    {profileHandle(project.repository)}
                  </ExternalLink>
                </span>
              )}
            </dd>
          </dl>
        </div>
      </header>

      <div className="arrive [--at:1]">
        <ProjectFigure slug={project.slug} />
      </div>

      <div className="mt-14 lg:mt-20">
        {project.body[locale].map((passage) => (
          <Part key={passage.heading} heading={passage.heading}>
            <PassageContent passage={passage} />
          </Part>
        ))}
        {project.repository === undefined || project.reading === undefined ? null : (
          <Part heading={t.project.reading}>
            <Reading repository={project.repository} files={project.reading} />
          </Part>
        )}
      </div>

      <nav
        aria-label={t.project.trackNavigation}
        className="border-rule mt-14 grid grid-cols-2 gap-6 border-t pt-8 lg:mt-20"
      >
        <div>
          {previous === undefined ? null : (
            <NeighbourLink project={previous} label={t.project.previous} back />
          )}
        </div>
        <div className="text-right">
          {next === undefined ? null : <NeighbourLink project={next} label={t.project.next} />}
        </div>
      </nav>
    </article>
  )
}

/** A part of the text: its heading on the side, what it says beside it. */
function Part({ heading, children }: { readonly heading: string; readonly children: ReactNode }) {
  return (
    <section
      data-reveal="row"
      className="border-rule grid gap-x-12 gap-y-4 border-t py-7 lg:grid-cols-[18rem_minmax(0,1fr)] lg:py-9"
    >
      <h2 className="text-2xl lg:text-3xl">{heading}</h2>
      <div className="min-w-0 space-y-8">{children}</div>
    </section>
  )
}

/** What a passage holds. Numbers come before the sentence that says where they come from. */
function PassageContent({ passage }: { readonly passage: Passage }) {
  const { text, diagram, points, measures } = passage

  return (
    <>
      {measures === undefined ? null : (
        <dl className="grid max-w-[46rem] gap-x-10 gap-y-7 sm:grid-cols-2">
          {measures.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse justify-end gap-1.5">
              <dt className="max-w-[32ch] text-lg leading-snug">{label}</dt>
              <dd className="text-accent text-4xl leading-none font-[450] tracking-[-0.02em] lg:text-5xl">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {text === undefined ? null : <p className="max-w-[60ch] text-xl leading-relaxed">{text}</p>}
      {diagram === undefined ? null : <Diagram rows={diagram} />}
      {points === undefined ? null : (
        <ul className="space-y-7">
          {points.map((point) => (
            <li key={point.title} className="max-w-[60ch]">
              <h3 className="text-xl font-[600]">{point.title}</h3>
              <p className="mt-1.5 text-xl leading-relaxed">{point.text}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

interface ReadingProps {
  readonly repository: string
  readonly files: readonly CodeLink[]
}

/** The files of a public repository to open first, each with the reason to. */
function Reading({ repository, files }: ReadingProps) {
  const { locale } = useTranslation()

  return (
    <ul className="space-y-5">
      {files.map(({ path, lines, why }) => (
        <li key={path} className="max-w-[60ch]">
          <ExternalLink
            href={`${repository}/blob/main/${path}${lines === undefined ? '' : `#${lines}`}`}
            className="text-link font-mono text-base [overflow-wrap:anywhere]"
          >
            {path}
          </ExternalLink>
          <p className="mt-1 text-xl leading-snug">{why[locale]}</p>
        </li>
      ))}
    </ul>
  )
}

const NEIGHBOUR_ARROW = 'ease-jo size-4 shrink-0 transition-transform duration-(--dur-kyu)'

interface NeighbourLinkProps {
  readonly project: Project
  readonly label: string
  /** Whether it goes back: the arrow comes first and points to the left. */
  readonly back?: boolean
}

/** A link to the previous or next track: what it is in small print, then its title. */
function NeighbourLink({ project, label, back = false }: NeighbourLinkProps) {
  const { locale } = useTranslation()

  return (
    <Link
      to="/{-$locale}/catalogue/$slug"
      params={trackParams(locale, project.slug)}
      className="group inline-block"
    >
      <span
        className={`small-print text-ink-soft flex items-center gap-2 ${back ? '' : 'justify-end'}`}
      >
        {back ? <ArrowLeft className={`${NEIGHBOUR_ARROW} group-hover:-translate-x-1.5`} /> : null}
        {label}
        {back ? null : <ArrowRight className={`${NEIGHBOUR_ARROW} group-hover:translate-x-1.5`} />}
      </span>
      <span className="ease-kyu group-hover:decoration-accent mt-2 block text-2xl underline decoration-transparent decoration-1 underline-offset-[0.2em] transition-colors duration-(--dur-kyu) lg:text-3xl">
        {project.title}
      </span>
    </Link>
  )
}
