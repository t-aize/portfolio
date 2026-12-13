/**
 * Head tags of a page: title, description, canonical URL, hreflang alternates, Open Graph.
 *
 * Every route calls {@link seo} from its `head()` with its locale and its locale-free path, so
 * the rules are written once: one canonical URL per language, each page pointing at its
 * translation (hreflang, both directions, plus `x-default`), and social tags that match.
 *
 * The social image is one static picture per language, drawn by `scripts/icons.ts`: the
 * name, the signature and the small print of the footer. Every page of a language shares it.
 */
import { absoluteUrl, alternatesFor } from '#/content/pages'
import { site } from '#/content/site'

import { type Locale, localizePath, otherLocale } from './locale'

/**
 * The social images written by `scripts/icons.ts`: their size, and the number of the drawing.
 * Discord and the others keep an image for as long as its address stays the same, so the
 * number is part of the address: raise it whenever the drawing changes.
 */
export const SOCIAL_IMAGE = { width: 1200, height: 630, version: 2 } as const

/** Public path of the social image of a language. */
export function socialImagePath(locale: Locale): string {
  return `/og/${locale}.png`
}

/** Open Graph wants territory-qualified locales. */
const OPEN_GRAPH_LOCALES: Readonly<Record<Locale, string>> = { fr: 'fr_FR', en: 'en_GB' }

export interface SeoInput {
  readonly locale: Locale
  /** Locale-free path of the page, for example `/notes`. */
  readonly path: string
  /** Page title, without the site name. Omit it on the home page, which has its own full title. */
  readonly title: string
  readonly description: string
  /** Set on pages that must stay out of search results (the 404 page). */
  readonly noIndex?: boolean
}

/** Appends the author's name to a page title: `Colophon | Tom B.`. */
export function pageTitle(title: string): string {
  return title.includes(site.name) ? title : `${title} | ${site.name}`
}

/** Builds the `meta` and `links` arrays of a TanStack Router `head()`. */
export function seo({ locale, path, title, description, noIndex = false }: SeoInput) {
  const fullTitle = pageTitle(title)
  const canonical = absoluteUrl(localizePath(locale, path))
  const image = `${absoluteUrl(socialImagePath(locale))}?v=${SOCIAL_IMAGE.version}`

  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { name: 'robots', content: noIndex ? 'noindex' : 'index, follow' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: site.name },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonical },
      { property: 'og:locale', content: OPEN_GRAPH_LOCALES[locale] },
      { property: 'og:locale:alternate', content: OPEN_GRAPH_LOCALES[otherLocale(locale)] },
      { property: 'og:image', content: image },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: String(SOCIAL_IMAGE.width) },
      { property: 'og:image:height', content: String(SOCIAL_IMAGE.height) },
      { property: 'og:image:alt', content: fullTitle },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:image', content: image },
    ],
    links: noIndex
      ? []
      : [
          { rel: 'canonical', href: canonical },
          ...alternatesFor(path).map(({ hreflang, href }) => ({
            rel: 'alternate',
            hrefLang: hreflang,
            href,
          })),
        ],
  }
}
