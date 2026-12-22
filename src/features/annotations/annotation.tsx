/**
 * An annotated word: a pencil mark on the text, and a bubble with more to say.
 *
 * The word stays part of its sentence. It is a real button, so the note is reached with a
 * keyboard and announced by a screen reader; without JavaScript it is simply the word. The
 * mark is drawn once the word is on screen, from the size the word really has.
 */
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import type { Note } from '#/content/annotations'
import { INSTANT } from '#/motion/springs'

import { PopupCard, usePopup } from './popup'
import { type Mark, markPath, seedOf } from './rough'

interface AnnotationProps {
  readonly note: Pick<Note, 'title' | 'text' | 'tags'>
  readonly mark?: Mark
  readonly children: string
}

export function Annotation({ note, mark = 'underline', children }: AnnotationProps) {
  const popup = usePopup()

  return (
    <>
      <button
        type="button"
        aria-expanded={popup.open}
        aria-describedby={popup.open ? popup.id : undefined}
        className="annotation relative inline-block cursor-help whitespace-nowrap"
        {...popup.anchor}
      >
        {children}
        <PencilMark mark={mark} text={children} />
      </button>
      <PopupCard popup={popup}>
        <p className="text-[0.9375rem] leading-snug text-pretty">
          <strong className="font-semibold">{note.title}.</strong> {note.text}
        </p>
        {note.tags === undefined ? null : (
          <p className="mt-1.5 font-mono text-xs opacity-70">{note.tags.join(', ')}</p>
        )}
      </PopupCard>
    </>
  )
}

interface PencilMarkProps {
  readonly mark: Mark
  readonly text: string
}

function PencilMark({ mark, text }: PencilMarkProps) {
  const svg = useRef<SVGSVGElement>(null)
  const calm = useReducedMotion() === true
  const [size, setSize] = useState<{ readonly width: number; readonly height: number }>()

  useEffect(() => {
    const word = svg.current?.parentElement
    if (word === null || word === undefined || typeof ResizeObserver === 'undefined') {
      return undefined
    }
    const observer = new ResizeObserver(() => {
      setSize({ width: word.offsetWidth, height: word.offsetHeight })
    })
    observer.observe(word)
    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <svg ref={svg} aria-hidden="true" className="annotation-mark">
      {size === undefined ? null : (
        <motion.path
          d={markPath(mark, size.width, size.height, seedOf(text))}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={Math.max(1.25, size.height * 0.032)}
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: '0px 0px -12% 0px' }}
          transition={
            calm
              ? INSTANT
              : {
                  pathLength: {
                    duration: mark === 'circle' ? 0.9 : 0.6,
                    delay: 0.45,
                    ease: 'easeInOut',
                  },
                  opacity: { duration: 0.01, delay: 0.45 },
                }
          }
        />
      )}
    </svg>
  )
}
