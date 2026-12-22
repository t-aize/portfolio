/**
 * The records, in a pile, to be handled.
 *
 * The sleeve on top can be thrown behind the others, turned over, and rid of its band of paper;
 * its disc can be pulled out and spun. Under the pile, a line says what each of these things is,
 * once it has been touched: that is the reward for touching it. The buttons do the same as the
 * hand, for a keyboard, and for whoever would not guess.
 *
 * Whatever is said about the music is in the list beside it. The pictures are decoration.
 */
import {
  AnimatePresence,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import { type PointerEvent, type ReactNode, useRef, useState } from 'react'

import { releases } from '#/content/listening'
import { useTranslation } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'
import { HEAVY, TRAIL } from '#/motion/springs'

import { Disc } from './disc'
import { Sleeve } from './sleeve'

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

/** Turned over, to be read. */
const READ = { x: 0, y: 0, rotate: 0, scale: 1 } as const

/** Degrees by which the hand tilts a sleeve, at its edges. */
const TILT = 9

/** What the line under the pile is about. */
type Subject = 'pile' | 'band' | 'disc' | 'back'

interface SleeveStackProps {
  /** Position of the release on top. */
  readonly front: number
  readonly onPick: (index: number) => void
}

export function SleeveStack({ front, onPick }: SleeveStackProps) {
  const { t } = useTranslation()
  const count = releases.length
  const top = releases[front]
  const calm = useReducedMotion() === true
  const pile = useRef<HTMLDivElement>(null)

  const [subject, setSubject] = useState<Subject>('pile')
  /** The releases whose band has been pulled off. */
  const [bare, setBare] = useState<readonly string[]>([])
  /** The letters read on each barcode, by release. */
  const [read, setRead] = useState<Readonly<Record<string, readonly number[]>>>({})
  const flipped = subject === 'back'
  const out = subject === 'disc'

  const lampX = useSpring(-0.5, TRAIL)
  const lampY = useSpring(0.7, TRAIL)
  const tiltX = useSpring(0, TRAIL)
  const tiltY = useSpring(0, TRAIL)
  const still = useMotionValue(0)

  if (top === undefined) return null
  const banded = !bare.includes(top.slug)
  const word = t.listening.codes[front] ?? ''
  const letters = read[top.slug] ?? []

  const pick = (index: number) => {
    setSubject('pile')
    onPick(index)
  }
  const next = () => {
    pick((front + 1) % count)
  }
  const toggleBand = () => {
    setBare(banded ? [...bare, top.slug] : bare.filter((slug) => slug !== top.slug))
    setSubject(banded ? 'band' : 'pile')
  }

  const follow = (event: PointerEvent<HTMLElement>) => {
    const box = pile.current?.getBoundingClientRect()
    if (box === undefined || box.width === 0) return
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    lampX.set((x - 0.9) * 2)
    lampY.set((0.5 - y) * 2)
    if (calm || event.pointerType !== 'mouse') return
    const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1 && event.buttons === 0
    tiltX.set(inside ? (0.5 - y) * TILT : 0)
    tiltY.set(inside ? (x - 0.5) * TILT : 0)
  }

  const captions: Readonly<Record<Subject, string>> = {
    pile: t.listening.about.pile,
    band: t.listening.about.band,
    disc: t.listening.about.disc,
    back: letters.length === 0 ? t.listening.about.back : decoded(word, letters, t.listening.about),
  }

  return (
    <div
      onPointerMove={follow}
      onPointerLeave={() => {
        tiltX.set(0)
        tiltY.set(0)
      }}
    >
      <motion.div
        ref={pile}
        className="pile"
        initial={false}
        animate={{ scale: out ? 0.78 : 1 }}
        transition={HEAVY}
      >
        {releases.map((release, index) => {
          const depth = (index - front + count) % count
          const onTop = depth === 0
          return (
            <Place
              key={release.slug}
              depth={depth}
              layer={onTop ? count + 1 : count - depth}
              flipped={onTop && flipped}
              onNext={next}
              onPress={() => {
                setSubject(flipped ? 'pile' : 'back')
              }}
              disc={
                <AnimatePresence>
                  {onTop ? (
                    <Disc
                      key="disc"
                      release={release}
                      out={out}
                      tucked={flipped}
                      lampX={lampX}
                      lampY={lampY}
                      onOut={(isOut) => {
                        setSubject(isOut ? 'disc' : 'pile')
                      }}
                    />
                  ) : null}
                </AnimatePresence>
              }
            >
              <Sleeve
                release={release}
                flipped={onTop && flipped}
                banded={!bare.includes(release.slug)}
                word={t.listening.codes[index] ?? ''}
                read={read[release.slug] ?? []}
                onRead={(place) => {
                  setRead((before) => ({
                    ...before,
                    [release.slug]: [...(before[release.slug] ?? []), place],
                  }))
                }}
                onUnband={toggleBand}
                onPick={pick}
                tiltX={onTop ? tiltX : still}
                tiltY={onTop ? tiltY : still}
              />
            </Place>
          )
        })}
      </motion.div>

      <div className="relative z-10 mt-10 lg:mt-12">
        <div className="flex flex-wrap gap-2">
          <Handle
            on={flipped}
            onPress={() => {
              setSubject(flipped ? 'pile' : 'back')
            }}
          >
            {t.listening.handles.flip}
          </Handle>
          <Handle on={!banded} onPress={toggleBand}>
            {t.listening.handles.band}
          </Handle>
          <Handle
            on={out}
            onPress={() => {
              setSubject(out ? 'pile' : 'disc')
            }}
          >
            {t.listening.handles.disc}
          </Handle>
          <Handle onPress={next}>{t.listening.handles.next}</Handle>
        </div>
        <output className="mt-4 block min-h-[9.7em] max-w-[52ch] text-lg leading-snug sm:min-h-[5.6em]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={subject}
              className="block italic"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              transition={{ duration: 0.22 }}
            >
              {captions[subject]}
            </motion.span>
          </AnimatePresence>
        </output>
      </div>
    </div>
  )
}

/** What has been read so far on a barcode, or the whole word and what it belongs to. */
function decoded(
  word: string,
  letters: readonly number[],
  copy: { readonly reading: string; readonly decoded: string },
): string {
  const shown = Array.from(word, (letter, place) => (letters.includes(place) ? letter : '_'))
  return interpolateText(shown.includes('_') ? copy.reading : copy.decoded, {
    word: shown.join(' '),
  })
}

interface HandleProps {
  /** Whether it is done. Left out when it is not something that can be undone. */
  readonly on?: boolean
  readonly onPress: () => void
  readonly children: string
}

function Handle({ on, onPress, children }: HandleProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      data-on={on === true ? '' : undefined}
      className="pill px-3 py-1.5 font-mono text-xs"
      onClick={onPress}
    >
      {children}
    </button>
  )
}

interface PlaceProps {
  readonly depth: number
  readonly layer: number
  readonly flipped: boolean
  readonly onNext: () => void
  readonly onPress: () => void
  readonly disc: ReactNode
  readonly children: ReactNode
}

/** A place in the pile. The sleeve is held by its card, and its disc comes with it. */
function Place({ depth, layer, flipped, onNext, onPress, disc, children }: PlaceProps) {
  const onTop = depth === 0
  const controls = useDragControls()
  const dragged = useRef(false)
  const lie = LIE[Math.min(depth, LIE.length - 1)] ?? LIE[0]

  return (
    <motion.div
      className="absolute inset-0"
      style={{ zIndex: layer }}
      initial={false}
      animate={flipped ? READ : lie}
      transition={HEAVY}
      whileDrag={{ scale: 1.03, rotate: 3 }}
      drag={onTop}
      dragControls={controls}
      dragListener={false}
      dragSnapToOrigin
      dragElastic={0.8}
      onDragStart={() => {
        dragged.current = true
      }}
      onDragEnd={(_, info) => {
        if (isThrown(info.offset, info.velocity)) onNext()
      }}
    >
      {disc}
      {/* The buttons under the pile do the same for a keyboard. */}
      <div
        role="presentation"
        data-reading={flipped ? '' : undefined}
        className={`sleeve ${onTop ? 'cursor-grab touch-pan-y active:cursor-grabbing' : 'pointer-events-none'}`}
        onPointerDown={(event) => {
          dragged.current = false
          if (onTop) controls.start(event)
        }}
        onClick={() => {
          if (onTop && !dragged.current) onPress()
        }}
      >
        {children}
      </div>
    </motion.div>
  )
}
