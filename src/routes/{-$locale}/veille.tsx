/** `/veille` and `/en/veille`: the technology watch. */
import { createFileRoute } from '@tanstack/react-router'

import { getDictionary } from '#/content/i18n'
import { routeLocale } from '#/lib/locale'
import { seo } from '#/lib/seo'
import { VeillePage } from '#/pages/veille'

export const Route = createFileRoute('/{-$locale}/veille')({
  head: ({ params }) => {
    const locale = routeLocale(params)
    const t = getDictionary(locale)
    return seo({
      locale,
      path: '/veille',
      title: `${t.veille.title}, ${t.nav.veille.toLowerCase()}`,
      description: t.veille.description,
    })
  },
  component: VeillePage,
})
