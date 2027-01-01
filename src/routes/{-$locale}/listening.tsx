/** `/listening` and `/en/listening`: what Tom listens to. */
import { createFileRoute } from '@tanstack/react-router'

import { getDictionary } from '#/content/i18n'
import { routeLocale } from '#/lib/locale'
import { seo } from '#/lib/seo'
import { ListeningPage } from '#/pages/listening'

export const Route = createFileRoute('/{-$locale}/listening')({
  head: ({ params }) => {
    const locale = routeLocale(params)
    const t = getDictionary(locale)
    return seo({
      locale,
      path: '/listening',
      title: t.listening.heading,
      description: t.listening.description,
    })
  },
  component: ListeningPage,
})
