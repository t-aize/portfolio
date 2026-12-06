/**
 * The not-found page: a track that is not on this record.
 *
 * Rendered in two situations, with the same markup: by the router when no route matches (or
 * when a project slug is unknown), and by the `/404` route, which is prerendered to `404.html`
 * so the static host has something to serve for unknown URLs.
 */
import { Link } from '@tanstack/react-router'

import { useTranslation } from '#/hooks/use-locale'
import { localeParams } from '#/lib/locale'

export function NotFound() {
  const { locale, t } = useTranslation()

  return (
    <div className="flex min-h-[70svh] flex-col justify-center py-20">
      <p className="small-print text-ink-soft flex gap-5">
        <span className="text-accent">404</span>
        <span>{t.notFound.eyebrow}</span>
      </p>
      <h1 className="mt-6 text-6xl lg:text-8xl">{t.notFound.title}</h1>
      <p className="text-ink-soft mt-6 max-w-[40ch] text-xl leading-snug">{t.notFound.body}</p>
      <p className="mt-10">
        <Link to="/{-$locale}" params={localeParams(locale)} className="text-link">
          {t.notFound.back}
        </Link>
      </p>
    </div>
  )
}
