/**
 * The current language, read from the URL.
 *
 * The URL is the only source of truth for the locale: there is no context, no cookie and no
 * state to keep in sync. Any component can ask which language it is rendered in, on the server
 * during prerendering exactly as in the browser.
 */
import { useLocation } from '@tanstack/react-router'

import { type Dictionary, getDictionary } from '#/content/i18n'
import { type Locale, splitLocale } from '#/lib/locale'

/**
 * Returns the locale of the current URL.
 *
 * It is derived from the pathname rather than from the route params because it must also work
 * where no route matched: the not-found page of `/en/anything` should still speak English.
 */
export function useLocale(): Locale {
  return useLocation({ select: (location) => splitLocale(location.pathname).locale })
}

/** Returns the current locale together with its dictionary: what most components need. */
export function useTranslation(): { locale: Locale; t: Dictionary } {
  const locale = useLocale()
  return { locale, t: getDictionary(locale) }
}
