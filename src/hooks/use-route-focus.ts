/**
 * Moves keyboard and screen-reader focus to the new page after a client-side navigation.
 *
 * Why: a full page load resets focus to the top of the document and the screen reader starts
 * reading. A client-side navigation swaps the content silently and leaves focus on the link
 * that was just activated, which may no longer exist. Focusing the main region restores the
 * expected behaviour: the next Tab starts in the new content and a screen reader announces it.
 */
import { useRouter } from '@tanstack/react-router'
import { type RefObject, useEffect } from 'react'

/**
 * Focuses `target` each time a navigation that changed the path has finished.
 *
 * - Hash and search changes are ignored: the visitor did not change page.
 * - The first load is ignored as well: the browser already handles it.
 * - `preventScroll` leaves scrolling to the router's scroll restoration.
 *
 * The target must be focusable from script (`tabIndex={-1}`).
 */
export function useRouteFocus(target: RefObject<HTMLElement | null>): void {
  const router = useRouter()

  useEffect(
    () =>
      router.subscribe('onResolved', ({ pathChanged }) => {
        if (pathChanged) target.current?.focus({ preventScroll: true })
      }),
    [router, target],
  )
}
