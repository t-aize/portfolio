/**
 * Renders a component inside a router, at a given URL.
 *
 * Almost every component reads the language from the URL or renders a link, so it needs a
 * router around it. This helper builds a small one in memory with the same paths as the site
 * (home, watch, music, CV, colophon, legal notice, project pages, with the optional locale prefix) and renders the given
 * element at its root, whatever the URL: the test chooses the URL, the component reacts to it.
 */
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'

/** The element under test. Module state: the root route is created once, tests run in turn. */
let element: ReactNode = null

function TestRoot() {
  return <>{element}</>
}

const rootRoute = createRootRoute({ component: TestRoot, notFoundComponent: TestRoot })
const localeRoute = createRoute({ getParentRoute: () => rootRoute, path: '{-$locale}' })
const routeTree = rootRoute.addChildren([
  localeRoute.addChildren([
    createRoute({ getParentRoute: () => localeRoute, path: '/' }),
    createRoute({ getParentRoute: () => localeRoute, path: 'colophon' }),
    createRoute({ getParentRoute: () => localeRoute, path: 'veille' }),
    createRoute({ getParentRoute: () => localeRoute, path: 'ecoute' }),
    createRoute({ getParentRoute: () => localeRoute, path: 'cv' }),
    createRoute({ getParentRoute: () => localeRoute, path: 'mentions-legales' }),
    createRoute({ getParentRoute: () => localeRoute, path: 'catalogue/$slug' }),
  ]),
])

/** Renders `ui` as if the visitor were at `url` (for example `/en/colophon`). */
export async function renderAt(url: string, ui: ReactNode) {
  element = ui
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
  })
  await router.load()
  return { router, ...render(<RouterProvider router={router} />) }
}
