/**
 * What the tracklist and a project page share about a track: how to link to it, and the name
 * under which its title travels between the two.
 *
 * The title of a project appears twice on the site, in its row of the tracklist and at the top
 * of its own page. Both elements carry the same `view-transition-name`, derived from the slug,
 * so the browser treats them as one element moving from a place to another instead of fading
 * one out and the other in. Keeping the name here guarantees that both sides agree on it.
 */
import type { CSSProperties } from 'react'

import { type Locale, localeParams } from '#/lib/locale'

/** Name shared by a track title in the list and on its own page. Unique per project. */
export function trackTransitionName(slug: string): string {
  return `track-${slug}`
}

/** Inline style that gives a title its transition name. */
export function trackTitleStyle(slug: string): CSSProperties {
  return { viewTransitionName: trackTransitionName(slug) }
}

/** Route params of a project page in a given language. */
export function trackParams(locale: Locale, slug: string) {
  return { ...localeParams(locale), slug }
}
