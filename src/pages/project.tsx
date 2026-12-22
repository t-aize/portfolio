/**
 * A project page: one track of the catalogue, played in full.
 *
 * Structure: where the track sits ("Piste 02 sur 06"), its title, one sentence and the small
 * print (year, state, stack, source); the demonstration of the project, large; then the text,
 * in short parts with their heading on the side. It ends with the previous and next tracks.
 *
 * The title carries the same `view-transition-name` as its row in the tracklist: arriving from
 * the list, the title travels here instead of fading.
 *
 * A project without a public repository says so in words. There is no disabled link and no
 * "coming soon" button: a private project is simply described.
 */
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'

import { ExternalLink } from '#/components/external-link'
import { stopId } from '#/components/navigation'
import { projects, type Track } from '#/content/projects'
import type { Project } from '#/content/schema'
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
                <ExternalLink href={project.repository} className="text-link">
                  GitHub
                  <span className="sr-only">: {t.project.viewRepository}</span>
                </ExternalLink>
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
          <section
            key={passage.heading}
            data-reveal="row"
            className="border-rule grid gap-x-12 gap-y-3 border-t py-7 lg:grid-cols-[18rem_minmax(0,1fr)] lg:py-9"
          >
            <h2 className="text-2xl lg:text-3xl">{passage.heading}</h2>
            <p className="max-w-[60ch] text-xl leading-relaxed">{passage.text}</p>
          </section>
        ))}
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
