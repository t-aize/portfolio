/**
 * Entry point of the dictionaries.
 *
 * Both languages are bundled together on purpose: the whole of the copy weighs a few kilobytes,
 * far less than the cost of loading a dictionary asynchronously and handling its pending state
 * on every navigation.
 */
import type { Locale } from '#/lib/locale'

import { en } from './en'
import { type Dictionary, fr } from './fr'

const dictionaries: Readonly<Record<Locale, Dictionary>> = { fr, en }

/** Returns every interface string for a locale. */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}

export type { Dictionary }
