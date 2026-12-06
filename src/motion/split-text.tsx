/**
 * Text that can arrive word by word.
 *
 * The opening statement of the home page is set large and comes in one word at a time, a
 * thirty-second note apart (see section 2 of `design/motion.css`). To animate words, each one
 * needs its own element; this module does the splitting without hurting anybody:
 *
 * - Screen readers get the sentence once, whole, from a visually hidden copy. The split copy
 *   is `aria-hidden`, so nothing is read word by word or twice.
 * - The words are real text in the prerendered HTML. Without JavaScript or with reduced motion
 *   they are just a sentence: the hiding style only exists while the intro plays.
 * - Copying the sentence still works, because the spaces between words are real text nodes.
 */
import { cssVars } from '#/lib/css-vars'

/**
 * Splits a sentence into the units that animate together.
 *
 * Only ordinary spaces separate words. A no-break space keeps its neighbours in one unit,
 * which is exactly what French punctuation needs: in "défendre !" the mark must never be
 * left behind on its own, neither on a line nor in time.
 *
 * @example splitWords('Puis j’apprends.') // ['Puis', 'j’apprends.']
 */
export function splitWords(text: string): string[] {
  return text.split(' ').filter((word) => word !== '')
}

/** A word with its position: the position times the stagger, and makes a stable key. */
interface Word {
  readonly text: string
  readonly index: number
}

function toWords(text: string): Word[] {
  return splitWords(text).map((word, index) => ({ text: word, index }))
}

interface SplitTextProps {
  /** The sentence. Plain text only: markup inside would not survive the split. */
  readonly children: string
  readonly className?: string
}

/**
 * Renders a sentence as individually animatable words.
 *
 * Each word receives `--word-index`, which the stylesheet multiplies by the stagger duration.
 * The component itself holds no animation logic: it is static markup, safe to prerender.
 */
export function SplitText({ children, className }: SplitTextProps) {
  const words = toWords(children)

  return (
    <span className={className}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((word) => (
          // Words can repeat within a sentence: the position is what identifies one.
          <span key={word.index}>
            <span
              className="split-word inline-block"
              style={cssVars({ '--word-index': word.index })}
            >
              {word.text}
            </span>
            {word.index < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </span>
  )
}
