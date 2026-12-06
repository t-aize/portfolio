/**
 * Locale primitives and the URL scheme of the site.
 *
 * Why this scheme: French is the author's language, so it owns the unprefixed URLs (`/`, `/notes`)
 * and English lives under `/en`. One optional path segment (`{-$locale}` in the route files)
 * carries the whole decision, every page exists as real prerendered HTML in both languages, and
 * search engines get one canonical URL per language (see `lib/seo.ts` for the hreflang side).
 *
 * Everything here is pure: the router, the sitemap and the tests all share these functions.
 */

/** Every language the site is written in. The order is the order of the hreflang links. */
export const LOCALES = ['fr', 'en'] as const

export type Locale = (typeof LOCALES)[number]

/** The locale served on unprefixed URLs. */
export const DEFAULT_LOCALE = 'fr' satisfies Locale

/** A value written once per language. Content files use it so a missing translation cannot compile. */
export type Localized<T = string> = Readonly<Record<Locale, T>>

export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value)
}

/**
 * Reads the optional `{-$locale}` route param.
 *
 * Returns `undefined` for a segment that is present but is not a prefixed locale, so the route can
 * answer 404 instead of silently serving French under `/de` or a duplicate of the home under `/fr`.
 */
export function localeFromParam(param: string | undefined): Locale | undefined {
  if (param === undefined) return DEFAULT_LOCALE
  return isLocale(param) && param !== DEFAULT_LOCALE ? param : undefined
}

/** The inverse of {@link localeFromParam}: the default locale has no URL segment at all. */
export function toLocaleParam(locale: Locale): Exclude<Locale, typeof DEFAULT_LOCALE> | undefined {
  return locale === DEFAULT_LOCALE ? undefined : locale
}

/**
 * Route params of a locale, for `<Link params>`.
 *
 * Every link on the site names its locale explicitly rather than inheriting the current one,
 * so a link always says where it goes. The objects are module constants: a link receives the
 * same reference on every render.
 */
const LOCALE_PARAMS = {
  fr: { locale: undefined },
  en: { locale: 'en' },
} as const satisfies Record<Locale, { locale: ReturnType<typeof toLocaleParam> }>

export function localeParams(locale: Locale): (typeof LOCALE_PARAMS)[Locale] {
  return LOCALE_PARAMS[locale]
}

/** The language a visitor switches to. With two locales, the switch is a single link, not a menu. */
export function otherLocale(locale: Locale): Locale {
  return locale === 'fr' ? 'en' : 'fr'
}

/**
 * Splits a pathname into its locale and its locale-free path.
 *
 * @example splitLocale('/en/notes') // { locale: 'en', path: '/notes' }
 * @example splitLocale('/notes')    // { locale: 'fr', path: '/notes' }
 */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const [, first, ...rest] = pathname.split('/')
  if (isLocale(first) && first !== DEFAULT_LOCALE) {
    return { locale: first, path: normalizePath(`/${rest.join('/')}`) }
  }
  return { locale: DEFAULT_LOCALE, path: normalizePath(pathname) }
}

/**
 * Builds the public pathname of a locale-free path. No trailing slash, to match the canonical
 * URLs that the host serves (`trailingSlash: false` in vercel.json).
 *
 * @example localizePath('en', '/notes') // '/en/notes'
 * @example localizePath('fr', '/')      // '/'
 */
export function localizePath(locale: Locale, path: string): string {
  const clean = normalizePath(path)
  const prefix = toLocaleParam(locale)
  if (prefix === undefined) return clean
  return clean === '/' ? `/${prefix}` : `/${prefix}${clean}`
}

/** Leading slash, no trailing slash, `/` for the root. */
function normalizePath(path: string): string {
  const trimmed = path.replace(/\/+$/, '')
  if (trimmed === '') return '/'
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

/**
 * The locale of a matched route, from its params. Routes validate the segment before rendering
 * (see `routes/{-$locale}/route.tsx`), so the fallback is only a type-level safety net.
 */
export function routeLocale(params: { readonly locale?: string | undefined }): Locale {
  return localeFromParam(params.locale) ?? DEFAULT_LOCALE
}
