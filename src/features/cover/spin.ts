/**
 * How the record turns: by itself, under the hand, and after the hand has let go.
 *
 * The disc has one speed, in degrees per second, that always tends towards the speed it should
 * have (a slow turn, slower still while its titles are being read). A throw only sets a new
 * speed, and the disc comes back by itself. The angle goes straight into the style of the disc:
 * nothing is rendered by React while it turns.
 *
 * It stops when the arm is put aside, and is held back for a moment when the needle comes down.
 *
 * On a touch screen the disc and the page want the same gesture. When the whole disc is on the
 * screen, the finger has it at once. When it is cut by an edge, a swipe scrolls the page, and a
 * short press takes the disc.
 */
import { useAnimationFrame, useInView, useMotionValue, useReducedMotion } from 'motion/react'
import { type PointerEvent, type RefObject, useEffect, useRef } from 'react'

import { turnBetween } from '#/lib/angle'
import { follow } from '#/motion/follow'

import { angleIn, takesFinger } from './geometry'

/** Turning by itself, and while the pointer is on it: slow enough to read along the grooves. */
const IDLE_SPEED = 26
const READING_SPEED = 7

/** A throw loses half of its extra speed in this time. */
const FRICTION_HALF_LIFE_MS = 420
const FASTEST = 900

/** What is left of the speed when the needle comes down on the disc. */
const NEEDLE_GRIP = 0.12

/** A press that moved less than this is a click, not a throw. */
const CLICK_SLOP_PX = 6

/** The disc counts as whole from this share of it on the screen. */
const WHOLE = 0.94

interface Hold {
  angle: number
  time: number
  x: number
  y: number
  moved: boolean
}

interface SpinOptions {
  readonly frame: RefObject<HTMLElement | null>
  readonly disc: RefObject<HTMLElement | null>
  /** The arm is beside the disc: nothing plays, and nothing turns. */
  readonly parked: boolean
  /** The disc was pressed without being turned. */
  readonly onPress: (event: PointerEvent<HTMLElement>) => void
}

export function useSpin({ frame, disc, parked, onPress }: SpinOptions) {
  const rotate = useMotionValue(0)
  const speed = useRef(IDLE_SPEED)
  const reading = useRef(false)
  const hold = useRef<Hold | undefined>(undefined)
  const visible = useInView(frame)
  const whole = useInView(frame, { amount: WHOLE })
  const calm = useReducedMotion() === true

  useAnimationFrame((_, delta) => {
    if (!visible || calm || hold.current !== undefined) return
    const elapsed = Math.min(delta, 100)
    const playing = reading.current ? READING_SPEED : IDLE_SPEED
    const target = parked ? 0 : playing
    speed.current = follow(speed.current, target, elapsed, FRICTION_HALF_LIFE_MS)
    rotate.set((rotate.get() + (speed.current * elapsed) / 1000) % 360)
  })

  // React listens to touches passively, and a passive listener cannot hold the page still.
  useEffect(() => {
    const element = disc.current
    if (element === null) return undefined
    let pressedAt = 0
    const onStart = (event: TouchEvent) => {
      pressedAt = event.timeStamp
    }
    const onMove = (event: TouchEvent) => {
      // Not cancelable: the page has started to scroll, and the gesture is its own.
      if (!event.cancelable || event.touches.length !== 1) return
      if (takesFinger(whole, event.timeStamp - pressedAt)) event.preventDefault()
    }
    element.addEventListener('touchstart', onStart, { passive: true })
    element.addEventListener('touchmove', onMove, { passive: false })
    return () => {
      element.removeEventListener('touchstart', onStart)
      element.removeEventListener('touchmove', onMove)
    }
  }, [disc, whole])

  return {
    rotate,
    whole,
    setReading: (value: boolean) => {
      reading.current = value
    },
    /** The needle touches the disc, which slows down and starts again by itself. */
    catchDisc: () => {
      speed.current *= NEEDLE_GRIP
    },
    handlers: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0 || !event.isPrimary) return
        event.currentTarget.setPointerCapture(event.pointerId)
        const box = frame.current?.getBoundingClientRect()
        if (box === undefined) return
        hold.current = {
          angle: angleIn(box, event.clientX, event.clientY),
          time: event.timeStamp,
          x: event.clientX,
          y: event.clientY,
          moved: false,
        }
        speed.current = 0
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const held = hold.current
        const box = frame.current?.getBoundingClientRect()
        if (held === undefined || box === undefined || !event.isPrimary) return
        if (!held.moved) {
          held.moved = Math.hypot(event.clientX - held.x, event.clientY - held.y) > CLICK_SLOP_PX
          if (!held.moved) return
        }
        const angle = angleIn(box, event.clientX, event.clientY)
        const turned = turnBetween(held.angle, angle)
        const elapsed = Math.max(event.timeStamp - held.time, 1)
        const now = Math.min(Math.max((turned / elapsed) * 1000, -FASTEST), FASTEST)
        speed.current = speed.current * 0.6 + now * 0.4
        rotate.set(rotate.get() + turned)
        held.angle = angle
        held.time = event.timeStamp
      },
      onPointerUp: (event: PointerEvent<HTMLElement>) => {
        if (!event.isPrimary) return
        const held = hold.current
        hold.current = undefined
        // A hand that stopped before letting go does not throw.
        if (held !== undefined && event.timeStamp - held.time > 90) speed.current = 0
        if (held !== undefined && !held.moved) onPress(event)
      },
      onPointerCancel: () => {
        hold.current = undefined
      },
    },
  }
}
