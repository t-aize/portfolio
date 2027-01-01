/** `/tech-watch` and `/en/tech-watch`: the technology watch. */
import { createFileRoute } from '@tanstack/react-router'

import { getDictionary } from '#/content/i18n'
import { routeLocale } from '#/lib/locale'
import { seo } from '#/lib/seo'
import { TechWatchPage } from '#/pages/tech-watch'

export const Route = createFileRoute('/{-$locale}/tech-watch')({
  head: ({ params }) => {
    const locale = routeLocale(params)
    const t = getDictionary(locale)
    return seo({
      locale,
      path: '/tech-watch',
      title: `${t.techWatch.title}, ${t.nav.techWatch.toLowerCase()}`,
      description: t.techWatch.description,
    })
  },
  component: TechWatchPage,
})
