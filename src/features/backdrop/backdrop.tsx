/**
 * The living background: a slow wash behind every page that answers the pointer and the scroll.
 *
 * It is built in two layers so that it can never be the reason a page looks broken:
 * - a CSS background (`.backdrop` in `design/base.css`), present from the first paint, which is
 *   the whole background for reduced motion, without JavaScript and without WebGL;
 * - a canvas drawn by a WebGL shader (`renderer.ts`), loaded as a separate chunk once the page
 *   is idle. It fades in above the CSS layer when its first frame exists.
 *
 * Flipping the record needs nothing here: the renderer reads its colours from the same tokens
 * as the stylesheet and listens for the change of side.
 */
import { useEffect, useRef } from 'react'

/** Let the page become interactive before fetching the renderer. */
const START_DELAY_MS = 300

export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    if (element === null || document.documentElement.dataset['motion'] !== 'on') return undefined

    let stop: (() => void) | undefined
    let cancelled = false
    const start = async () => {
      const { startBackdrop } = await import('./renderer')
      if (!cancelled) stop = startBackdrop(element)
    }
    const timer = window.setTimeout(() => {
      void start()
    }, START_DELAY_MS)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      stop?.()
    }
  }, [])

  return (
    <div aria-hidden="true" className="backdrop">
      <canvas ref={canvas} />
    </div>
  )
}
