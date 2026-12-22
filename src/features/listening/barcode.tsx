/**
 * The barcode on the back of a sleeve. It is a real one, and it says something: a word per
 * record. Pointed at, it is read letter by letter, the way a scanner does (`code39.ts`).
 */
import type { PointerEvent } from 'react'

import { code39 } from './code39'

/** The white margin a scanner needs on each side, in narrow lines. */
const QUIET = 10
const HEIGHT = 40

interface BarcodeProps {
  readonly word: string
  /** Places of the letters that have been read. */
  readonly read: readonly number[]
  readonly onRead: (place: number) => void
}

export function Barcode({ word, read, onRead }: BarcodeProps) {
  const { width, letters } = code39(word)

  const scan = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (box.width === 0) return
    const at = ((event.clientX - box.left) / box.width) * (width + QUIET * 2) - QUIET
    const place = letters.findIndex((letter) => at >= letter.x && at <= letter.x + letter.width)
    // The stars at both ends are not part of the word.
    if (place > 0 && place < letters.length - 1 && !read.includes(place - 1)) onRead(place - 1)
  }

  return (
    <svg
      viewBox={`${-QUIET} -6 ${width + QUIET * 2} ${HEIGHT + 12}`}
      aria-hidden="true"
      className="w-full cursor-crosshair touch-none bg-white"
      onPointerDown={(event) => {
        event.stopPropagation()
        scan(event)
      }}
      onPointerMove={scan}
      onClick={(event) => {
        event.stopPropagation()
      }}
    >
      {letters.map((letter, index) => (
        <g key={letter.x} fill={read.includes(index - 1) ? '#d3301f' : '#16110e'}>
          {letter.bars.map((bar) => (
            <rect key={bar.x} x={bar.x} y={0} width={bar.width} height={HEIGHT} />
          ))}
        </g>
      ))}
    </svg>
  )
}
