/**
 * The router of the site.
 *
 * Besides the usual options, two things are decided here:
 * - every navigation runs inside a View Transition, labelled with a type that the stylesheet
 *   turns into a direction (`motion/view-transitions.ts`, section 4 of `design/motion.css`);
 * - a guard is installed first, because the router leaves the promises of skipped transitions
 *   unhandled (TanStack/router#7906, still present in the installed 1.171.0).
 */
import { createRouter as createTanStackRouter } from '@tanstack/react-router'

import { installViewTransitionGuard, resolveTransitionTypes } from './motion/view-transitions'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  // The router is also created on the server while prerendering, where there is no document.
  if (typeof document !== 'undefined') installViewTransitionGuard()

  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    defaultViewTransition: { types: resolveTransitionTypes },
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
