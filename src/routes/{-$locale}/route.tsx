/**
 * The language layout: every page of the site is a child of this route.
 *
 * `{-$locale}` is an optional path segment. Absent, the page is in French (`/notes`); present,
 * it must be a prefixed locale (`/en/notes`). Anything else is not a page of this site, so the
 * route answers "not found" rather than serve French under `/de`, or a duplicate of the home
 * page under `/fr`.
 *
 * It also wraps its children in the shell (obi, main region, footer), which is why the obi does
 * not re-mount when the visitor moves from one page to another.
 */
import { createFileRoute, notFound, Outlet } from '@tanstack/react-router'

import { Shell } from '#/components/shell'
import { localeFromParam } from '#/lib/locale'

export const Route = createFileRoute('/{-$locale}')({
  beforeLoad: ({ params }) => {
    // `notFound()` is the router's own signal: it must be thrown, and it is not an Error.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (localeFromParam(params.locale) === undefined) throw notFound()
  },
  component: LocaleLayout,
})

function LocaleLayout() {
  return (
    <Shell>
      <Outlet />
    </Shell>
  )
}
