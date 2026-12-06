/**
 * A project page: one track of the catalogue, played in full.
 *
 * Structure: where the track sits ("Piste 02 sur 05"), its title, one sentence, then the text
 * on one side and the small print on the other (year, state, stack, source), like the credits
 * column of a lyric sheet. It ends with the previous and next tracks.
 *
 * The title carries the same `view-transition-name` as its row in the tracklist: arriving from
 * the list, the title travels here instead of fading.
 *
 * A project without a public repository says so in words. There is no disabled link and no
 * "coming soon" button: a private project is simply described.
 */
import { Link } from '@tanstack/react-router'

import { ExternalLink } from '#/components/external-link'
import { stopId } from '#/components/navigation'
import { projects, type Track } from '#/content/projects'
import type { Project } from '#/content/schema'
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
        <h1 className="mt-6 text-6xl lg:text-8xl">
          <span className="track-title inline-block" style={trackTitleStyle(project.slug)}>
            {project.title}
          </span>
        </h1>
        <p className="arrive mt-8 max-w-[44ch] text-xl leading-snug [--at:1] lg:text-2xl lg:leading-snug">
          {project.summary[locale]}
        </p>
      </header>

      <div className="grid gap-x-16 gap-y-10 pt-4 lg:grid-cols-[1fr_17rem]">
        <div className="max-w-[60ch] space-y-6 text-lg">
          {project.body[locale].map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <dl className="small-print grid grid-cols-[6rem_1fr] content-start gap-x-4 gap-y-4 lg:grid-cols-1 lg:gap-y-1">
          <dt className="text-ink-soft">{t.project.year}</dt>
          <dd className="lg:mb-5">{project.year}</dd>

          <dt className="text-ink-soft">{t.project.status}</dt>
          <dd className="lg:mb-5">{t.project.statuses[project.status]}</dd>

          <dt className="text-ink-soft">{t.project.stack}</dt>
          <dd className="lg:mb-5">
            <ul className="space-y-1">
              {project.stack.map((technology) => (
                <li key={technology}>{technology}</li>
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

      <nav
        aria-label={t.project.trackNavigation}
        className="border-rule mt-14 grid grid-cols-2 gap-6 border-t pt-8 lg:mt-20"
      >
        <div>
          {previous === undefined ? null : (
            <NeighbourLink project={previous} label={t.project.previous} />
          )}
        </div>
        <div className="text-right">
          {next === undefined ? null : <NeighbourLink project={next} label={t.project.next} />}
        </div>
      </nav>
    </article>
  )
}

interface NeighbourLinkProps {
  readonly project: Project
  readonly label: string
}

/** A link to the previous or next track: what it is in small print, then its title. */
function NeighbourLink({ project, label }: NeighbourLinkProps) {
  const { locale } = useTranslation()

  return (
    <Link
      to="/{-$locale}/catalogue/$slug"
      params={trackParams(locale, project.slug)}
      className="group inline-block"
    >
      <span className="small-print text-ink-soft block">{label}</span>
      <span className="ease-kyu group-hover:decoration-accent mt-2 block text-2xl underline decoration-transparent decoration-1 underline-offset-[0.2em] transition-colors duration-(--dur-kyu) lg:text-3xl">
        {project.title}
      </span>
    </Link>
  )
}
