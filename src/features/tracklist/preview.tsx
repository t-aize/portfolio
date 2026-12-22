/**
 * The picture that follows the pointer over the short rows of the catalogue: the demonstration
 * of the project, held a little askew, like a photograph someone hands over.
 *
 * It is a picture and nothing else: out of reach of the pointer, of the keyboard and of a screen
 * reader. The real demonstration is on the page of the project.
 */
import { AnimatePresence, motion, useSpring, useTransform, useVelocity } from 'motion/react'
import { type PointerEvent, useState } from 'react'
import { createPortal } from 'react-dom'

import { ProjectFigure } from '#/features/figures/project-figure'
import { QUICK, TRAIL } from '#/motion/springs'

const WIDTH = 380
/** Beside the cursor, and never under it. */
const GAP = 28

export interface Preview {
  readonly slug: string | undefined
  readonly x: ReturnType<typeof useSpring>
  readonly y: ReturnType<typeof useSpring>
  /** For a row: shows its project under a mouse. */
  readonly over: (slug: string) => {
    readonly onPointerEnter: (event: PointerEvent<HTMLElement>) => void
    readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void
    readonly onPointerLeave: () => void
  }
}

/** Left edge of the picture: on the right of the cursor while there is room, else on its left. */
export function previewLeft(x: number, screenWidth: number): number {
  return x + GAP + WIDTH < screenWidth ? x + GAP : x - GAP - WIDTH
}

export function usePreview(): Preview {
  const [slug, setSlug] = useState<string>()
  const x = useSpring(0, TRAIL)
  const y = useSpring(0, TRAIL)

  return {
    slug,
    x,
    y,
    over: (project) => ({
      onPointerEnter: (event) => {
        if (event.pointerType !== 'mouse' || innerWidth < 1024) return
        // The first one starts at the cursor: it must not fly in from where it was last seen.
        if (slug === undefined) {
          x.jump(previewLeft(event.clientX, innerWidth))
          y.jump(event.clientY)
        }
        setSlug(project)
      },
      onPointerMove: (event) => {
        x.set(previewLeft(event.clientX, innerWidth))
        y.set(event.clientY)
      },
      onPointerLeave: () => {
        setSlug(undefined)
      },
    }),
  }
}

export function PreviewCard({ preview }: { readonly preview: Preview }) {
  const speed = useVelocity(preview.x)
  const rotate = useTransform(speed, [-1800, 0, 1800], [-9, -2, 5])
  const [asked, setAsked] = useState(false)
  // No document to draw in until a first row has been pointed at.
  if (!asked && preview.slug !== undefined) setAsked(true)
  if (!asked) return null

  return createPortal(
    <motion.div
      aria-hidden="true"
      inert
      className="pointer-events-none fixed top-0 left-0 z-30"
      style={{ x: preview.x, y: preview.y, rotate, width: WIDTH }}
    >
      <AnimatePresence>
        {preview.slug === undefined ? null : (
          <motion.div
            key={preview.slug}
            initial={{ opacity: 0, scale: 0.85, y: '-50%' }}
            animate={{ opacity: 1, scale: 1, y: '-50%' }}
            exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.12 } }}
            transition={QUICK}
            className="slip absolute inset-x-0 top-0 rounded-2xl p-6 [&_button]:hidden [&_figcaption]:hidden [&_output]:hidden"
          >
            <ProjectFigure slug={preview.slug} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body,
  )
}
