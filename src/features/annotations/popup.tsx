/**
 * The bubble that appears next to a word when it is pointed at.
 *
 * One behaviour for every small note of the site, whatever opens it:
 * - a mouse: it opens on hover, stays while the pointer is on it, and leaves shortly after;
 * - a keyboard: it opens with the focus and closes with Escape or when the focus moves on;
 * - a finger: a tap opens it, a tap anywhere else closes it.
 *
 * It is drawn at the end of the document, over everything, so no section can cover or cut it,
 * and it is placed from the box of the word at the moment it opens. Scrolling closes it.
 */
import { AnimatePresence, motion } from 'motion/react'
import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'

import { QUICK } from '#/motion/springs'

/** Room kept between a bubble and the edges of the screen, and between a bubble and its word. */
const MARGIN = 10
const GAP = 12

/** The tip keeps clear of the round corners. */
const CORNER = 20

/** Above the word when there is this much room, under it otherwise. */
const ROOM_ABOVE = 170

/** Long enough to move the pointer from the word to the bubble. */
const LEAVE_DELAY_MS = 140

export interface Placement {
  readonly side: 'above' | 'below'
  /** Middle of the word, from the left of the screen. The bubble is centred on it. */
  readonly middle: number
  /** Distance from the top of the screen, or from its bottom when the bubble is above. */
  readonly offset: number
}

type Box = Pick<DOMRect, 'left' | 'top' | 'bottom' | 'width'>

/** Where a bubble goes for a word at `box`, on a screen of a given height. */
export function placeFor(box: Box, screenHeight: number): Placement {
  const above = box.top >= ROOM_ABOVE || box.top > screenHeight - box.bottom
  return {
    side: above ? 'above' : 'below',
    middle: box.left + box.width / 2,
    offset: above ? screenHeight - box.top + GAP : box.bottom + GAP,
  }
}

/**
 * How far a bubble of a given width moves away from the middle of its word to stay on the
 * screen: 0 nearly always, and then its tip is exactly in its middle.
 */
export function shiftFor(middle: number, width: number, screenWidth: number): number {
  const left = middle - width / 2
  const kept = Math.min(Math.max(left, MARGIN), Math.max(screenWidth - width - MARGIN, MARGIN))
  return kept - left
}

export interface Popup {
  readonly id: string
  readonly open: boolean
  readonly placement: Placement | undefined
  readonly keep: () => void
  readonly leave: () => void
  /** Spread on the element that opens the bubble. */
  readonly anchor: {
    readonly onPointerEnter: (event: PointerEvent<HTMLElement>) => void
    readonly onPointerLeave: () => void
    readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void
    readonly onFocus: (event: FocusEvent<HTMLElement>) => void
    readonly onBlur: () => void
    readonly onClick: (event: MouseEvent<HTMLElement>) => void
    readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  }
}

export function usePopup(): Popup {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [placement, setPlacement] = useState<Placement>()
  const timer = useRef(0)
  const touch = useRef(false)
  const word = useRef<HTMLElement | null>(null)

  const keep = useCallback(() => {
    window.clearTimeout(timer.current)
  }, [])
  const show = useCallback((element: HTMLElement) => {
    window.clearTimeout(timer.current)
    word.current = element
    setPlacement(placeFor(element.getBoundingClientRect(), innerHeight))
    setOpen(true)
  }, [])
  const hide = useCallback(() => {
    window.clearTimeout(timer.current)
    setOpen(false)
  }, [])
  const leave = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setOpen(false)
    }, LEAVE_DELAY_MS)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onPress = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && word.current?.contains(event.target) !== true) hide()
    }
    window.addEventListener('scroll', hide, { passive: true })
    window.addEventListener('resize', hide)
    document.addEventListener('pointerdown', onPress)
    return () => {
      window.removeEventListener('scroll', hide)
      window.removeEventListener('resize', hide)
      document.removeEventListener('pointerdown', onPress)
    }
  }, [open, hide])

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    [],
  )

  return {
    id,
    open,
    placement,
    keep,
    leave,
    anchor: {
      onPointerEnter: (event) => {
        if (event.pointerType === 'mouse') show(event.currentTarget)
      },
      onPointerLeave: leave,
      onPointerDown: (event) => {
        touch.current = event.pointerType !== 'mouse'
      },
      onFocus: (event) => {
        if (event.currentTarget.matches(':focus-visible')) show(event.currentTarget)
      },
      onBlur: hide,
      onClick: (event) => {
        if (touch.current && open) hide()
        else show(event.currentTarget)
      },
      onKeyDown: (event) => {
        if (event.key === 'Escape') hide()
      },
    },
  }
}

interface PopupCardProps {
  readonly popup: Popup
  readonly children: ReactNode
}

export function PopupCard({ popup, children }: PopupCardProps) {
  // Nothing to draw, and no document to draw it in, until a first bubble has been asked for.
  if (popup.placement === undefined) return null

  return createPortal(
    <AnimatePresence>
      {popup.open ? (
        <Bubble popup={popup} placement={popup.placement}>
          {children}
        </Bubble>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}

interface BubbleProps extends PopupCardProps {
  readonly placement: Placement
}

/** The bubble itself: as wide as its text, centred on the word, and grown from its tip. */
function Bubble({ popup, placement, children }: BubbleProps) {
  const { side, middle, offset } = placement
  const above = side === 'above'
  const box = useRef<HTMLDivElement>(null)
  const [{ width, shift }, setFit] = useState({ width: 0, shift: 0 })

  // Its width depends on its text: it is measured before the browser paints it.
  useLayoutEffect(() => {
    const measured = box.current?.offsetWidth ?? 0
    setFit({ width: measured, shift: shiftFor(middle, measured, innerWidth) })
  }, [middle])

  const tip = Math.min(Math.max(width / 2 - shift, CORNER), Math.max(width - CORNER, CORNER))

  return (
    <motion.div
      ref={box}
      id={popup.id}
      role="note"
      onPointerEnter={popup.keep}
      onPointerLeave={popup.leave}
      initial={{ opacity: 0, y: above ? 8 : -8, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: above ? 4 : -4, scale: 0.94, transition: { duration: 0.1 } }}
      transition={QUICK}
      className="bubble fixed z-60 w-max max-w-[min(17rem,calc(100vw-1.25rem))] px-3.5 py-2.5"
      style={{
        left: middle - width / 2 + shift,
        transformOrigin: `${tip}px ${above ? '100%' : '0%'}`,
        ...(above ? { bottom: offset } : { top: offset }),
      }}
    >
      <span
        aria-hidden="true"
        className={`bubble-tip ${above ? '-bottom-1' : '-top-1'}`}
        style={{ left: tip }}
      />
      <div className="relative">{children}</div>
    </motion.div>
  )
}
