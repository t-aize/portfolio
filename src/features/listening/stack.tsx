/**
 * The sleeves, in a pile.
 *
 * The one on top can be grabbed and thrown: far or fast enough, it goes to the back and the next
 * one is on top. A press does the same. Its record comes out on the side and turns, flat, with a
 * light that stays still.
 *
 * It is a way to handle the list beside it, which holds every word and works with a keyboard, so
 * the pile is hidden from assistive technology.
 */
import { motion, useReducedMotion } from 'motion/react'
import { useRef } from 'react'

import { COVER_SIZE, coverPath, releases } from '#/content/listening'
import { HEAVY } from '#/motion/springs'

/** Thrown, rather than put back: distance in pixels, or speed in pixels per second. */
const FAR = 120
const FAST = 550

export function isThrown(
  offset: { x: number; y: number },
  speed: { x: number; y: number },
): boolean {
  return Math.hypot(offset.x, offset.y) > FAR || Math.hypot(speed.x, speed.y) > FAST
}

/** How a sleeve lies, from its place in the pile. The one on top is straight. */
const LIE = [
  { x: 0, y: 0, rotate: -1.5, scale: 1 },
  { x: '-5%', y: '3%', rotate: -7, scale: 0.97 },
  { x: '4%', y: '5%', rotate: 4.5, scale: 0.95 },
  { x: '-2%', y: '-3%', rotate: 8, scale: 0.93 },
] as const

interface SleeveStackProps {
  /** Position of the release on top. */
  readonly front: number
  readonly onNext: () => void
}

export function SleeveStack({ front, onNext }: SleeveStackProps) {
  const count = releases.length
  const top = releases[front]
  const dragged = useRef(false)
  const calm = useReducedMotion() === true

  return (
    <div aria-hidden="true" className="relative mr-[26%] aspect-square select-none">
      {top === undefined ? null : (
        <motion.div
          key={top.slug}
          className="absolute inset-0"
          style={{ zIndex: count }}
          initial={{ x: 0 }}
          animate={{ x: '37%' }}
          transition={{ ...HEAVY, delay: 0.12 }}
        >
          <div className="shine" />
          <motion.div
            className="shine-hub"
            animate={calm ? { rotate: 0 } : { rotate: 360 }}
            transition={{ duration: 1.8, ease: 'linear', repeat: Infinity }}
          >
            <span className="bg-paper absolute top-[12%] left-1/2 size-1.5 -translate-x-1/2 rounded-full" />
          </motion.div>
        </motion.div>
      )}
      {releases.map((release, index) => {
        const depth = (index - front + count) % count
        const onTop = depth === 0
        return (
          <motion.div
            key={release.slug}
            className={`sleeve ${onTop ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''}`}
            style={{ zIndex: onTop ? count + 1 : count - depth }}
            initial={false}
            animate={LIE[Math.min(depth, LIE.length - 1)] ?? LIE[0]}
            transition={HEAVY}
            whileHover={onTop ? { rotate: 0, scale: 1.015 } : {}}
            whileDrag={{ scale: 1.03, rotate: 3 }}
            drag={onTop}
            dragSnapToOrigin
            dragElastic={0.8}
            onDragStart={() => {
              dragged.current = true
            }}
            onDragEnd={(_, info) => {
              if (isThrown(info.offset, info.velocity)) onNext()
            }}
            onPointerDown={() => {
              dragged.current = false
            }}
            onClick={() => {
              if (onTop && !dragged.current) onNext()
            }}
          >
            <img
              src={coverPath(release.slug)}
              alt=""
              width={COVER_SIZE}
              height={COVER_SIZE}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </motion.div>
        )
      })}
    </div>
  )
}
