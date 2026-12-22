/**
 * A paper plane that waits on the line over the addresses.
 *
 * Pressed, or when the address is copied, it makes a loop across the page and leaves by the side.
 * It can also be taken: it turns its nose where the hand goes, and thrown, it flies straight on
 * into an edge of the screen, which shakes. The plane crumples and falls. Put down without a
 * throw, it goes back to its line. Each time a plane is lost, a new sheet folds itself.
 *
 * Nothing depends on it: it is hidden from assistive technology, and it stays where it is for a
 * visitor who asked for less motion.
 */
import {
  animate,
  motion,
  type MotionValue,
  type PanInfo,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import { type RefObject, useRef, useState } from 'react'

import { angleOf, turnBetween } from '#/lib/angle'
import { HEAVY } from '#/motion/springs'

import {
  AT_REST,
  type Bounds,
  crashInto,
  type Edge,
  type Loop,
  loop,
  NOSE,
  type Point,
  speedOf,
  throwDirection,
} from './flight'
import { Impact, Paper, Trail } from './paper'

const LOOP_EASE = [0.3, 0.1, 0.65, 1] as const

/** Under this speed, in pixels per second, the hand has no direction to give. */
const STEERS = 90

/** The width of the plane on most screens, in pixels: 3.3rem. */
const SMALLEST = 53

/** How fast things fall, in pixels per second squared. */
const GRAVITY = 3200

/** Which way each edge pushes the plane back. */
const PUSHES: Readonly<Record<Edge, Point>> = {
  left: { x: 1, y: 0 },
  right: { x: -1, y: 0 },
  top: { x: 0, y: 1 },
  bottom: { x: 0, y: -1 },
}

type Phase =
  | { readonly name: 'rest' }
  | { readonly name: 'folding' }
  | ({ readonly name: 'looping' } & Loop)
  | { readonly name: 'thrown'; readonly path: string; readonly duration: number }
  | {
      readonly name: 'crashed'
      readonly path: string
      readonly duration: number
      readonly edge: Edge
      readonly at: Point
      readonly scale: number
    }

const LOOKS = {
  rest: 'flat',
  looping: 'flat',
  thrown: 'flat',
  crashed: 'crumpled',
  folding: 'folding',
} as const

/** The plane of a page, and the way to make it leave. */
export function usePaperPlane() {
  const calm = useReducedMotion() === true
  const home = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>({ name: 'rest' })

  return {
    home,
    phase,
    setPhase,
    calm,
    /** The loop. It always starts from the line, whatever the hand did before. */
    fly: () => {
      const place = home.current?.getBoundingClientRect()
      if (calm || place === undefined || phase.name !== 'rest') return
      setPhase({
        name: 'looping',
        ...loop({
          from: { x: place.width / 2, y: place.height / 2 },
          run: place.left + place.width / 2,
          height: window.innerHeight,
        }),
      })
    },
  }
}

/** The part of the screen in which a plane can fly: beside the spine, and above the end. */
function skyAround(home: RefObject<HTMLElement | null>): Bounds {
  const page = home.current?.closest('footer')?.getBoundingClientRect()
  return {
    left: page?.left ?? 0,
    right: page?.right ?? document.documentElement.clientWidth,
    top: 0,
    bottom: Math.min(window.innerHeight, page?.bottom ?? window.innerHeight),
  }
}

/** Turns to an angle by the shortest way. */
function turnTo(angle: MotionValue<number>, target: number) {
  return animate(angle, angle.get() + turnBetween(angle.get(), target), {
    type: 'spring',
    stiffness: 420,
    damping: 32,
  })
}

interface PaperPlaneProps {
  readonly plane: ReturnType<typeof usePaperPlane>
}

export function PaperPlane({ plane: { home, phase, setPhase, calm, fly } }: PaperPlaneProps) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const angle = useMotionValue(AT_REST)
  /** 1 when the nose is to the right, and -1 when the plane is turned over to go left. */
  const side = useMotionValue(-1)
  const squash = useMotionValue(1)
  const opacity = useMotionValue(1)
  const free = phase.name === 'rest'
  /** Motion also reports a tap at the end of a drag: only a press that did not move is one. */
  const moved = useRef(false)

  const face = (direction: Point) => {
    turnTo(angle, angleOf(direction))
    // Going straight up or down, it stays on the side it was.
    if (Math.abs(direction.x) > 0.2) animate(side, Math.sign(direction.x), { duration: 0.16 })
  }

  const steer = (_: unknown, { velocity }: PanInfo) => {
    const speed = Math.hypot(velocity.x, velocity.y)
    if (calm || speed < STEERS) return
    face({ x: velocity.x / speed, y: velocity.y / speed })
  }

  const goHome = () => {
    animate(x, 0, HEAVY)
    animate(y, 0, HEAVY)
    turnTo(angle, AT_REST)
    animate(side, -1, { duration: 0.2 })
  }

  const startAgain = () => {
    x.jump(0)
    y.jump(0)
    angle.jump(AT_REST)
    side.jump(-1)
    opacity.jump(1)
    setPhase({ name: 'folding' })
  }

  /** Straight on, into an edge, and down. */
  const crash = async (velocity: Point, direction: Point) => {
    const place = home.current?.getBoundingClientRect()
    if (place === undefined) return
    const middle = { x: place.width / 2, y: place.height / 2 }
    const start = { x: x.get(), y: y.get() }
    const from = { x: place.left + middle.x + start.x, y: place.top + middle.y + start.y }
    const nose = place.width * NOSE
    const sky = skyAround(home)
    const { edge, distance } = crashInto(from, direction, nose, sky)
    const duration = Math.max(distance / speedOf(velocity, sky), 0.06)
    const end = { x: start.x + direction.x * distance, y: start.y + direction.y * distance }
    const flight = {
      path: `M${middle.x + start.x} ${middle.y + start.y}L${middle.x + end.x} ${middle.y + end.y}`,
      duration,
    }

    setPhase({ name: 'thrown', ...flight })
    face(direction)
    await Promise.all([
      animate(x, end.x, { duration, ease: 'linear' }),
      animate(y, end.y, { duration, ease: 'linear' }),
    ])

    setPhase({
      name: 'crashed',
      ...flight,
      edge,
      scale: place.width / SMALLEST,
      at: {
        x: middle.x + end.x + direction.x * nose,
        y: middle.y + end.y + direction.y * nose,
      },
    })
    await animate(squash, [1, 0.55, 1.08, 1], { duration: 0.32 })

    // It comes off the edge, and falls to the bottom of the screen.
    const push = PUSHES[edge]
    const floor = sky.bottom - place.top - place.height * 0.95
    const drop = Math.max(floor - end.y, 0)
    const fall = Math.min(Math.sqrt((2 * drop) / GRAVITY), 0.95)
    if (fall > 0.08) {
      animate(x, end.x + push.x * place.width * 0.9, { duration: fall, ease: 'easeOut' })
      animate(angle, angle.get() + turnBetween(angle.get(), side.get() > 0 ? 22 : 158), {
        duration: fall,
      })
      await animate(y, floor, { duration: fall, ease: 'easeIn' })
      await animate(y, [floor, floor - place.height * 0.35, floor], {
        duration: 0.26,
        ease: ['easeOut', 'easeIn'],
      })
    }
    await animate(opacity, 0, { duration: 0.35, delay: 0.55 })
    startAgain()
  }

  const letGo = (_: unknown, { velocity }: PanInfo) => {
    const direction = throwDirection(velocity)
    if (calm || direction === undefined) {
      goHome()
      return
    }
    void crash(velocity, direction)
  }

  const looping = phase.name === 'looping'
  const straight = phase.name === 'thrown' || phase.name === 'crashed'

  return (
    <div
      ref={home}
      aria-hidden="true"
      data-alive={looping || phase.name === 'thrown' ? '' : undefined}
      className="absolute right-1 bottom-full z-20 aspect-[58/46] w-[clamp(3.3rem,2.7vw,6.5rem)] sm:right-6"
    >
      {looping ? <Trail path={phase.path} duration={phase.duration} ease={LOOP_EASE} /> : null}
      {straight ? <Trail path={phase.path} duration={phase.duration} ease="linear" /> : null}
      {phase.name === 'crashed' ? (
        <Impact at={phase.at} edge={phase.edge} scale={phase.scale} />
      ) : null}
      <motion.div
        className={`absolute inset-0 touch-none select-none ${
          free ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
        }`}
        style={{ x, y, opacity }}
        drag={free}
        dragMomentum={false}
        onPointerDown={() => {
          moved.current = false
        }}
        onDragStart={() => {
          moved.current = true
        }}
        onDrag={steer}
        onDragEnd={letGo}
        onTap={() => {
          if (!moved.current) fly()
        }}
      >
        <motion.div
          key={looping ? 'looping' : 'here'}
          className="absolute inset-0"
          style={
            looping
              ? { offsetPath: `path("${phase.path}")`, offsetRotate: `auto ${-AT_REST}deg` }
              : {}
          }
          {...(looping
            ? {
                initial: { offsetDistance: '0%' },
                animate: { offsetDistance: '100%' },
                transition: { duration: phase.duration, ease: [...LOOP_EASE] },
                onAnimationComplete: startAgain,
              }
            : { whileHover: { y: -4, rotate: 5 }, transition: HEAVY })}
        >
          <motion.div className="absolute inset-0" style={{ rotate: angle }}>
            <motion.div className="absolute inset-0" style={{ scaleX: squash, scaleY: side }}>
              <Paper
                state={LOOKS[phase.name]}
                onFolded={() => {
                  setPhase({ name: 'rest' })
                }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}
