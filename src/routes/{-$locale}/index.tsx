/** `/` and `/en`: the home page. */
import { createFileRoute } from '@tanstack/react-router'

import { getDictionary } from '#/content/i18n'
import { routeLocale } from '#/lib/locale'
import { seo } from '#/lib/seo'
import { HomePage } from '#/pages/home'

export const Route = createFileRoute('/{-$locale}/')({
  head: ({ params }) => {
    const locale = routeLocale(params)
    const t = getDictionary(locale)
    return seo({ locale, path: '/', title: t.home.title, description: t.meta.description })
  },
  component: HomePage,
})
