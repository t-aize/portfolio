/**
 * The compact disc of a sleeve.
 *
 * In its sleeve, only a side of it shows: it can be pulled out by hand, or pressed. Out, the hand
 * turns it, throws it into a spin, and presses it to put it back. It belongs to its sleeve and
 * goes where the sleeve goes.
 */
import {
  animate,
  motion,
  type MotionValue,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import { type PointerEvent, useEffect, useId, useRef } from 'react'

import type { Release } from '#/content/listening'
import { angleOf, turnBetween } from '#/lib/angle'
import { follow } from '#/motion/follow'
import { HEAVY } from '#/motion/springs'

import { lightDisc } from './diffraction'

/** How far it is out of its sleeve, in shares of the sleeve. */
const PEEKS = '37%'
const OUT = '72%'

/** Pulled further than this, in pixels, it comes out. Moved less than the other, it was pressed. */
const PULLED = 46
const PRESSED = 6

/** Degrees per second: on its own, and at most when it is thrown. */
const IDLE = 46
const FASTEST = 1500
const FRICTION_HALF_LIFE_MS = 900

/** Enough for a dense screen, and small enough to be drawn at every frame. */
const LARGEST = 900

interface DiscProps {
  readonly release: Release
  readonly out: boolean
  /** Fully in the sleeve, while its back is read. */
  readonly tucked: boolean
  /** Where the visitor holds the lamp, in radii of the disc. */
  readonly lampX: MotionValue<number>
  readonly lampY: MotionValue<number>
  readonly onOut: (out: boolean) => void
}

export function Disc({ release, out, tucked, lampX, lampY, onOut }: DiscProps) {
  const calm = useReducedMotion() === true
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const visible = useInView(frame)
  const engraving = useId()
  const pulled = useMotionValue(0)
  const rotate = useMotionValue(0)
  const speed = useRef(IDLE)
  const hold = useRef<{ x: number; y: number; angle: number; time: number; moved: boolean }>(
    undefined,
  )

  const light = (seconds: number) => {
    const target = canvas.current
    if (target === null) return
    const size = Math.min(
      Math.round(target.clientWidth * Math.min(window.devicePixelRatio, 2)),
      LARGEST,
    )
    if (size === 0) return
    if (target.width !== size) {
      target.width = size
      target.height = size
    }
    // The lamp is never quite still, as when something shiny is held in the hand.
    const lamp = {
      x: lampX.get() + Math.sin(seconds * 0.7) * 0.16,
      y: lampY.get() + Math.cos(seconds * 0.5) * 0.12,
    }
    if (lightDisc(target, lamp)) target.dataset['lit'] = ''
  }

  // Without movement, one picture is enough.
  useEffect(() => {
    if (calm) light(0)
  })

  useAnimationFrame((time, delta) => {
    if (!visible || calm) return
    light(time / 1000)
    if (hold.current !== undefined) return
    const elapsed = Math.min(delta, 100)
    speed.current = follow(speed.current, IDLE, elapsed, FRICTION_HALF_LIFE_MS)
    rotate.set((rotate.get() + (speed.current * elapsed) / 1000) % 360)
  })

  const angleUnder = (event: PointerEvent<HTMLElement>) => {
    const box = frame.current?.getBoundingClientRect()
    if (box === undefined) return 0
    return angleOf({
      x: event.clientX - box.left - box.width / 2,
      y: event.clientY - box.top - box.height / 2,
    })
  }

  const letGo = (event: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const held = hold.current
    if (held === undefined || !event.isPrimary) return
    hold.current = undefined
    if (event.timeStamp - held.time > 90) speed.current = 0
    if (!cancelled && (!held.moved || (!out && pulled.get() > PULLED))) onOut(!out)
    animate(pulled, 0, HEAVY)
  }

  let place = PEEKS
  if (out) place = OUT
  if (tucked) place = '0%'

  return (
    <motion.div
      className={`absolute inset-0 ${tucked ? 'pointer-events-none' : ''}`}
      initial={{ x: '0%' }}
      animate={{ x: place }}
      exit={{ x: '0%', transition: { duration: 0.16 } }}
      transition={HEAVY}
    >
      <motion.div
        ref={frame}
        className={`cd cursor-grab active:cursor-grabbing ${out ? 'touch-none' : 'touch-pan-y'}`}
        style={{ x: pulled }}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return
          event.currentTarget.setPointerCapture(event.pointerId)
          hold.current = {
            x: event.clientX,
            y: event.clientY,
            angle: angleUnder(event),
            time: event.timeStamp,
            moved: false,
          }
          if (out) speed.current = 0
        }}
        onPointerMove={(event) => {
          const held = hold.current
          if (held === undefined || !event.isPrimary) return
          held.moved ||= Math.hypot(event.clientX - held.x, event.clientY - held.y) > PRESSED
          if (!held.moved) return
          if (!out) {
            // It only comes out by its side, and holds back a little at the end.
            const way = event.clientX - held.x
            pulled.set(way < 0 ? way * 0.12 : way / (1 + way / 900))
            return
          }
          const angle = angleUnder(event)
          const turned = turnBetween(held.angle, angle)
          const now = (turned / Math.max(event.timeStamp - held.time, 1)) * 1000
          speed.current = Math.min(Math.max(speed.current * 0.6 + now * 0.4, -FASTEST), FASTEST)
          rotate.set(rotate.get() + turned)
          held.angle = angle
          held.time = event.timeStamp
        }}
        onPointerUp={(event) => {
          letGo(event, false)
        }}
        onPointerCancel={(event) => {
          letGo(event, true)
        }}
      >
        <div className="shine" />
        <canvas ref={canvas} className="cd-light" />
        {/* What is engraved around the middle of a real one: the only part that is seen to turn. */}
        <motion.svg viewBox="0 0 200 200" className="absolute inset-0 size-full" style={{ rotate }}>
          <path id={engraving} d="M63 100a37 37 0 1 1 74 0a37 37 0 1 1 -74 0" fill="none" />
          <text className="font-mono text-[5px]" fill="rgb(30 26 40 / 72%)">
            <textPath href={`#${engraving}`} textLength={222} lengthAdjust="spacing">
              {`${release.title}, ${release.artist}, ${release.label} ${release.year}`}
            </textPath>
          </text>
        </motion.svg>
      </motion.div>
    </motion.div>
  )
}
