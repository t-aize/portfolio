/**
 * Runs the reveals (`motion/reveal.ts`) for the page on screen, and again after each page
 * change, when the router has put the new page in the document.
 */
import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'

import { watchReveals } from '#/motion/reveal'

export function useReveals(): void {
  const router = useRouter()

  useEffect(() => {
    let stop = watchReveals()
    const unsubscribe = router.subscribe('onRendered', () => {
      stop()
      stop = watchReveals()
    })
    return () => {
      unsubscribe()
      stop()
    }
  }, [router])
}
