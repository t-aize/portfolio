/**
 * Fills `{name}` placeholders of a translated string with values or elements.
 *
 * Why: sentences differ between languages, so a sentence that contains a number or a Japanese
 * gloss cannot be built by gluing fragments together in JSX. The dictionary keeps the sentence
 * whole ("s'appelle un obi ({obi})") and the component provides what goes in the holes.
 */
import { Fragment, type ReactNode } from 'react'

const PLACEHOLDER = /\{(\w+)\}/g

/**
 * Returns the text as renderable nodes, each placeholder replaced by its value.
 * An unknown placeholder is left as written, so a typo is visible on the page instead of
 * silently producing an empty hole.
 *
 * @example interpolate('Piste {number} sur {total}', { number: '02', total: '05' })
 */
export function interpolate(text: string, values: Readonly<Record<string, ReactNode>>): ReactNode {
  const parts = text.split(PLACEHOLDER)
  // `split` with one capture group alternates: text, name, text, name, and so on, text.
  return parts.map((part, index) => {
    const isPlaceholder = index % 2 === 1
    const key = `${index}:${part}`
    if (!isPlaceholder) return <Fragment key={key}>{part}</Fragment>
    return <Fragment key={key}>{part in values ? values[part] : `{${part}}`}</Fragment>
  })
}

/** Same as {@link interpolate} for plain strings (attributes, document titles). */
export function interpolateText(
  text: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return text.replace(PLACEHOLDER, (match, name: string) =>
    name in values ? String(values[name]) : match,
  )
}
