/**
 * A sentence with some of its words annotated.
 *
 * The text stays a plain string in `content/`: nothing in it says which words carry a note. The
 * notes name the words they belong to, and the first place each one appears gets the mark.
 */
import { Fragment } from 'react'

import type { Note } from '#/content/annotations'
import { cssVars } from '#/lib/css-vars'

import { Annotation } from './annotation'

export interface Segment {
  readonly text: string
  readonly note?: Note | undefined
}

/** Letters and digits: what may not touch a word for it to be that word and not a part of one. */
const WORD = /[\p{L}\p{N}]/u

/** Where `term` stands as a whole word in `text`, or -1. */
function findWord(text: string, term: string): number {
  for (let at = text.indexOf(term); at !== -1; at = text.indexOf(term, at + 1)) {
    const before = text[at - 1] ?? ' '
    const after = text[at + term.length] ?? ' '
    if (!WORD.test(before) && !WORD.test(after)) return at
  }
  return -1
}

/** The first of several texts in which a word stands. */
export function firstWith(texts: readonly string[], term: string): string | undefined {
  return texts.find((text) => findWord(text, term) !== -1)
}

/** Cuts a text into plain parts and annotated words, in reading order. */
export function annotate(text: string, notes: readonly Note[]): Segment[] {
  const found = notes
    .map((note) => ({ note, at: findWord(text, note.term) }))
    .filter(({ at }) => at !== -1)
    .toSorted((one, other) => one.at - other.at)

  const segments: Segment[] = []
  let from = 0
  for (const { note, at } of found) {
    if (at < from) continue
    if (at > from) segments.push({ text: text.slice(from, at) })
    segments.push({ text: note.term, note })
    from = at + note.term.length
  }
  if (from < text.length) segments.push({ text: text.slice(from) })
  return segments
}

/** An annotated word, or a plain one, with its position in the sentence. */
interface Word extends Segment {
  readonly index: number
}

/**
 * Cuts a sentence into the words that arrive one after the other. Only ordinary spaces separate
 * words: a no-break space keeps its neighbours together, which is what French punctuation needs.
 */
export function wordsOf(segments: readonly Segment[]): Word[] {
  return segments
    .flatMap((segment): Segment[] =>
      segment.note === undefined
        ? segment.text.split(/(?<= )/u).map((text) => ({ text }))
        : [segment],
    )
    .map((segment, index) => ({ text: segment.text, note: segment.note, index }))
}

interface ArrivingTextProps {
  readonly children: string
  readonly notes: readonly Note[]
}

/**
 * The same, for a sentence that comes in word by word (`.split-word` in `design/motion.css`).
 * The words are real text with real spaces: nothing is duplicated for a screen reader, and
 * without JavaScript it is simply a sentence.
 */
export function ArrivingText({ children, notes }: ArrivingTextProps) {
  return wordsOf(annotate(children, notes)).map(({ text, note, index }) =>
    // The space after an annotated word is a space, not a word: in a box of its own it would
    // indent the line it opens.
    text.trim() === '' ? (
      <Fragment key={index}>{text}</Fragment>
    ) : (
      <Fragment key={index}>
        <span className="split-word inline-block" style={cssVars({ '--word-index': index })}>
          {note === undefined ? (
            text.trimEnd()
          ) : (
            <Annotation note={note} mark={note.mark ?? 'underline'}>
              {text}
            </Annotation>
          )}
        </span>
        {text.endsWith(' ') ? ' ' : null}
      </Fragment>
    ),
  )
}

interface AnnotatedTextProps {
  readonly children: string
  readonly notes: readonly Note[]
}

export function AnnotatedText({ children, notes }: AnnotatedTextProps) {
  return annotate(children, notes).map((segment) => (
    <Fragment key={segment.text}>
      {segment.note === undefined ? (
        segment.text
      ) : (
        <Annotation note={segment.note} mark={segment.note.mark ?? 'underline'}>
          {segment.text}
        </Annotation>
      )}
    </Fragment>
  ))
}
