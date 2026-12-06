/**
 * `/catalogue/$slug` and `/en/catalogue/$slug`: one project.
 *
 * The loader resolves the slug against the catalogue. An unknown slug is a "not found", which
 * also makes the build fail if a link ever points at a project that does not exist: every page
 * is prerendered, so a broken internal link is caught before it ships.
 */
import { createFileRoute, notFound } from '@tanstack/react-router'

import { projectPath } from '#/content/pages'
import { findTrack } from '#/content/projects'
import { routeLocale } from '#/lib/locale'
import { seo } from '#/lib/seo'
import { ProjectPage } from '#/pages/project'

export const Route = createFileRoute('/{-$locale}/catalogue/$slug')({
  loader: ({ params }) => {
    const track = findTrack(params.slug)
    // `notFound()` is the router's own signal: it must be thrown, and it is not an Error.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (track === undefined) throw notFound()
    return { slug: track.project.slug }
  },
  head: ({ params }) => {
    const track = findTrack(params.slug)
    if (track === undefined) return {}
    const locale = routeLocale(params)
    return seo({
      locale,
      path: projectPath(track.project.slug),
      title: track.project.title,
      description: track.project.summary[locale],
    })
  },
  component: ProjectRoute,
})

function ProjectRoute() {
  const { slug } = Route.useLoaderData()
  const track = findTrack(slug)
  // The loader has already rejected unknown slugs: this only narrows the type.
  if (track === undefined) return null
  return <ProjectPage track={track} />
}
