/**
 * `/404`: the not-found page as a real route.
 *
 * It exists for the static host. The build prerenders this route to `404.html` (see the `pages`
 * option in vite.config.ts), which Vercel serves, with a 404 status, for any URL that is not a
 * file. In the browser the router then takes over and shows the same page in the language of
 * the URL.
 */
import { createFileRoute } from '@tanstack/react-router'

import { NotFound } from '#/components/not-found'
import { Shell } from '#/components/shell'
import { getDictionary } from '#/content/i18n'
import { DEFAULT_LOCALE } from '#/lib/locale'
import { seo } from '#/lib/seo'

export const Route = createFileRoute('/404')({
  head: () => {
    const t = getDictionary(DEFAULT_LOCALE)
    return seo({
      locale: DEFAULT_LOCALE,
      path: '/404',
      title: t.notFound.title,
      description: t.notFound.body,
      noIndex: true,
    })
  },
  component: NotFoundRoute,
})

function NotFoundRoute() {
  return (
    <Shell>
      <NotFound />
    </Shell>
  )
}
