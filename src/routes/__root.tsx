/**
 * The root route: the HTML document itself.
 *
 * It renders `<html>`, `<head>` and `<body>` once for every page, and owns what must exist
 * before anything else:
 * - the language of the document, taken from the URL;
 * - the boot script that sets the side of the record and the motion preference before the
 *   first paint (see `design/boot-script.ts`);
 * - the stylesheet and the preload of the three font files the first screen needs.
 *
 * Page-specific tags (title, description, canonical, hreflang) come from each route's `head()`
 * through `lib/seo.ts`.
 */
import geistMonoLatin from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?url'
import newsreaderLatin from '@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2?url'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import type { ReactNode } from 'react'

import { NotFound } from '#/components/not-found'
import { Shell } from '#/components/shell'
import { site } from '#/content/site'
import { bootScript } from '#/design/boot-script'
import japaneseSubset from '#/design/fonts/shippori-mincho-subset.woff2?url'
import { useLocale } from '#/hooks/use-locale'

import appCss from '#/styles.css?url'

/** Static, trusted string from design/boot-script.ts: it is code of this site, not content. */
const bootScriptHtml = { __html: bootScript } as const

const devtoolsConfig = { position: 'bottom-right' } as const
const devtoolsPlugins = [{ name: 'TanStack Router', render: <TanStackRouterDevtoolsPanel /> }]

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      // `viewport-fit=cover`: the page runs under the notch and the home indicator, and the
      // spine keeps its controls clear of them with `env(safe-area-inset-*)` (spine.tsx).
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'author', content: site.name },
      { name: 'color-scheme', content: 'light dark' },
    ],
    links: [
      // The three files that set the first screen (the intro, then the cover): text, small
      // print and the katakana signature. Fetched with the HTML so no glyph swaps in view.
      // Not in development: Vite serves the stylesheet's own font URLs with a cache-busting
      // query, so a preload never matches them there and the browser reports it as unused.
      ...(import.meta.env.DEV ? [] : [newsreaderLatin, geistMonoLatin, japaneseSubset]).map(
        (href) => ({
          rel: 'preload',
          href,
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous' as const,
        }),
      ),
      { rel: 'stylesheet', href: appCss },
      // The mark, drawn by scripts/icons.ts: the vector for browsers that take one, the .ico
      // for the others, and the larger versions for home screens.
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'manifest', href: '/site.webmanifest' },
    ],
  }),
  notFoundComponent: RootNotFound,
  shellComponent: RootDocument,
})

/** No route matched at all: the not-found page still gets the full frame of the site. */
function RootNotFound() {
  return (
    <Shell>
      <NotFound />
    </Shell>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  const locale = useLocale()

  return (
    // The boot script adds data attributes to <html> before React hydrates: that difference
    // with the prerendered markup is expected, hence `suppressHydrationWarning`.
    <html lang={locale} suppressHydrationWarning>
      <head>
        <HeadContent />
        {/*
          Sets the side of the record and the motion preference before the first paint. It
          also writes the one `theme-color` tag, which takes the paper of the side shown
          (`paintBars` in boot-script.ts): a tag rendered here could only follow the system
          preference, and React reorders and restores the tags it renders.
        */}
        <script dangerouslySetInnerHTML={bootScriptHtml} />
      </head>
      <body>
        {children}
        <TanStackDevtools config={devtoolsConfig} plugins={devtoolsPlugins} />
        <Scripts />
      </body>
    </html>
  )
}
