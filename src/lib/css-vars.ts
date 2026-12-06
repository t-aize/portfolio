/**
 * Inline CSS custom properties, typed.
 *
 * Several animations are written once in the stylesheet and parameterised per element by a
 * custom property (the index of a word, of a beat, of a letter). React's `style` type does not
 * know custom properties, and the usual way around it is a type assertion at every call site.
 * This helper is the one place where the two types meet, without any assertion.
 */
import type { CSSProperties } from 'react'

type CustomProperties = Readonly<Record<`--${string}`, string | number>>

/** @example <span style={cssVars({ '--word-index': 3 })} /> */
export function cssVars<Vars extends CustomProperties>(vars: Vars): CSSProperties & Vars {
  const style: CSSProperties = {}
  return Object.assign(style, vars)
}
