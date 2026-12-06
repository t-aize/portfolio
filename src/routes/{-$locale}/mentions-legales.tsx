/**
 * `/mentions-legales` and `/en/mentions-legales`: the legal notice.
 *
 * The path is French in both languages: the notice exists because French law asks for it, and
 * the English page is a translation of it, not a different document.
 */
import { createFileRoute } from '@tanstack/react-router'

import { getDictionary } from '#/content/i18n'
import { routeLocale } from '#/lib/locale'
import { seo } from '#/lib/seo'
import { LegalPage } from '#/pages/legal'

export const Route = createFileRoute('/{-$locale}/mentions-legales')({
  head: ({ params }) => {
    const locale = routeLocale(params)
    const t = getDictionary(locale)
    return seo({
      locale,
      path: '/mentions-legales',
      title: t.legal.title,
      description: t.legal.description,
    })
  },
  component: LegalPage,
})
