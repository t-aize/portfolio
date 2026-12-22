/**
 * The frame every page sits in.
 *
 * Back to front: the living background, the page (main region and footer), and the spine.
 * There is no header: the spine on the left edge is the navigation.
 *
 * `MotionConfig` tells Motion to respect the visitor's preference: with reduced motion, nothing
 * it animates travels.
 *
 * The shell also owns the one piece of behaviour that belongs to the frame rather than to a
 * page: after a client-side navigation, focus moves to the main region (`useRouteFocus`), so
 * keyboard and screen-reader users land in the new content.
 */
import { MotionConfig } from 'motion/react'
import { type ReactNode, useRef } from 'react'

import { Backdrop } from '#/features/backdrop/backdrop'
import { useReveals } from '#/hooks/use-reveals'
import { useRouteFocus } from '#/hooks/use-route-focus'

import { PencilFilters } from './pencil-filters'
import { SiteFooter } from './site-footer'
import { MAIN_ID, SkipLink } from './skip-link'
import { Spine } from './spine'

interface ShellProps {
  readonly children: ReactNode
}

export function Shell({ children }: ShellProps) {
  const main = useRef<HTMLElement>(null)
  useRouteFocus(main)
  useReveals()

  return (
    <MotionConfig reducedMotion="user">
      <SkipLink />
      <PencilFilters />
      <Backdrop />
      <Spine />
      {/*
        The spine is pinned to the left edge: the page starts after it. Nothing may widen the
        page sideways (the record of the cover reaches past its own box), so what sticks out is clipped here, without turning this into a scrolling box. On paper there
        is no spine (it is hidden in print), so the page takes its room back.
      */}
      <div className="overflow-x-clip pr-(--safe-right) pl-(--spine) print:pr-0 print:pl-0">
        {/* Focused from script only (skip link, route changes): no focus ring on the region. */}
        <main id={MAIN_ID} ref={main} tabIndex={-1} className="outline-none">
          <div className="mx-auto max-w-[100rem] px-5 sm:px-8 lg:px-10">{children}</div>
        </main>
        <SiteFooter />
      </div>
    </MotionConfig>
  )
}
