/** `/cv` and `/en/cv`: the CV, as a page that prints on one sheet of A4. */
import { createFileRoute } from '@tanstack/react-router'

import { getDictionary } from '#/content/i18n'
import { routeLocale } from '#/lib/locale'
import { seo } from '#/lib/seo'
import { CvPage } from '#/pages/cv'

export const Route = createFileRoute('/{-$locale}/cv')({
  head: ({ params }) => {
    const locale = routeLocale(params)
    const t = getDictionary(locale)
    return seo({
      locale,
      path: '/cv',
      title: t.cv.title,
      description: t.cv.description,
    })
  },
  component: CvPage,
})
