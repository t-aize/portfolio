/** `/colophon` and `/en/colophon`: how the site is made. */
import { createFileRoute } from '@tanstack/react-router'

import { getDictionary } from '#/content/i18n'
import { routeLocale } from '#/lib/locale'
import { seo } from '#/lib/seo'
import { ColophonPage } from '#/pages/colophon'

export const Route = createFileRoute('/{-$locale}/colophon')({
  head: ({ params }) => {
    const locale = routeLocale(params)
    const t = getDictionary(locale)
    return seo({
      locale,
      path: '/colophon',
      title: t.colophon.title,
      description: t.colophon.description,
    })
  },
  component: ColophonPage,
})
