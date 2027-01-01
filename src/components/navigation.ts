/**
 * The journey of the site, as data.
 *
 * The home page is one continuous read: who and what, the projects, the person, and the way to
 * write to them. The music has a page of its own, so that nothing stands between the work and
 * the contact. These are its stops, in order. The spine
 * lists them, the sections number themselves from this list, and a deep page (a project, the
 * colophon) uses it to say which stop it belongs to.
 */
import type { Dictionary } from '#/content/i18n'
import type { JapaneseKey } from '#/content/japanese'

export type StopKey = 'cover' | 'catalogue' | 'notes' | 'contact'

export interface Stop {
  readonly key: StopKey
  /** `id` of the section on the home page, and the hash that leads to it. */
  readonly id: string
  /** Japanese gloss shown next to the section's heading. The cover has none: it has a name. */
  readonly gloss?: JapaneseKey
}

export const STOPS: readonly Stop[] = [
  { key: 'cover', id: 'top' },
  { key: 'catalogue', id: 'catalogue', gloss: 'works' },
  { key: 'notes', id: 'notes', gloss: 'about' },
  { key: 'contact', id: 'contact', gloss: 'contact' },
]

/** Label keys of the stops in the dictionaries: a stop key is also a `nav` key. */
export type StopLabel = Extract<keyof Dictionary['nav'], StopKey>

const STOP_IDS: Readonly<Record<StopKey, string>> = {
  cover: 'top',
  catalogue: 'catalogue',
  notes: 'notes',
  contact: 'contact',
}

/** `id` of a stop's section. */
export function stopId(key: StopKey): string {
  return STOP_IDS[key]
}

/** "01" to "04": the number printed on the spine and in front of the section's heading. */
export function stopNumber(key: StopKey): string {
  return String(STOPS.findIndex((stop) => stop.key === key) + 1).padStart(2, '0')
}

/**
 * The stop a deep page belongs to, from its locale-free path. A project page sits under the
 * catalogue; the colophon and the not-found page belong to no stop.
 */
export function parentStop(path: string): StopKey | undefined {
  return path.startsWith('/catalogue/') ? 'catalogue' : undefined
}
