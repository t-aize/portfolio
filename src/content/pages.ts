/**
 * The list of every page of the site, as data.
 *
 * Why it exists: the site is fully prerendered, and three things must agree on which URLs exist:
 * the prerenderer (vite.config.ts), the sitemap, and the hreflang links. Deriving all three from
 * this one list means a new project appears everywhere at once, in both languages.
 *
 * This module is imported by vite.config.ts. Vite loads its config with Node's own module
 * resolution, which knows neither the `#/` alias nor extensionless imports: this file and the
 * few it imports (the project list, `site.ts`, `lib/locale.ts`) therefore use relative paths
 * with an explicit `.ts` extension. Type-only imports are erased and are free to do otherwise.
 */
import { type Locale, LOCALES, localizePath } from '../lib/locale.ts'
import { projects } from './projects/index.ts'
import { site } from './site.ts'

/**
 * Locale-free paths of the fixed pages. The home page is the whole journey (cover, projects,
 * about, contact). Five pages live apart from it: the technology watch, the music, the CV, the
 * colophon and the legal notice.
 *
 * Paths are in English in both languages, like the code: only the text of a page is translated.
 * A path that changes keeps its old address alive in the `redirects` of `vercel.json`.
 */
export const STATIC_PATHS = [
  '/',
  '/tech-watch',
  '/listening',
  '/cv',
  '/colophon',
  '/legal',
] as const

/** Locale-free path of a project page. */
export function projectPath(slug: string): string {
  return `/projects/${slug}`
}

/** Every locale-free path of the site. */
export function contentPaths(): string[] {
  return [...STATIC_PATHS, ...projects.map((project) => projectPath(project.slug))]
}

/** A page in one language, with the absolute URLs of all its translations. */
export interface SitePage {
  readonly locale: Locale
  /** Public pathname, for example `/en/colophon`. */
  readonly path: string
  /** hreflang alternates, the page itself included, plus `x-default`. */
  readonly alternates: readonly { readonly hreflang: string; readonly href: string }[]
}

/** Absolute URL of a public pathname. The root has no trailing slash. */
export function absoluteUrl(pathname: string): string {
  return pathname === '/' ? site.url : `${site.url}${pathname}`
}

/**
 * hreflang alternates of a locale-free path: one per language, and `x-default` pointing at the
 * default-locale version for visitors whose language is neither.
 */
export function alternatesFor(path: string): SitePage['alternates'] {
  return [
    ...LOCALES.map((locale) => ({
      hreflang: locale,
      href: absoluteUrl(localizePath(locale, path)),
    })),
    { hreflang: 'x-default', href: absoluteUrl(localizePath('fr', path)) },
  ]
}

/** Every page of the site in every language. */
export function sitePages(): SitePage[] {
  return contentPaths().flatMap((path) =>
    LOCALES.map((locale) => ({
      locale,
      path: localizePath(locale, path),
      alternates: alternatesFor(path),
    })),
  )
}
