/**
 * What the official release pages say about each record of the shelf: its credit, its tracks and
 * how long they last (`scripts/fetch-covers.ts`), and what links two records together.
 */
import covers from '#/content/covers-manifest.json'
import { type Release, releases } from '#/content/listening'

export interface Track {
  readonly name: string
  readonly seconds: number
}

interface Pressing {
  readonly copyright: string
  readonly tracks: readonly Track[]
}

const PRESSINGS: ReadonlyMap<string, Pressing> = new Map(Object.entries(covers))
const NOTHING: Pressing = { copyright: '', tracks: [] }

export function pressingOf(release: Release): Pressing {
  return PRESSINGS.get(release.slug) ?? NOTHING
}

/** A length as it is printed on the back of a record: `4:39`. */
export function lengthOf(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** The other record of the shelf that carries the same track, by its place, if there is one. */
export function alsoOn(track: Track, release: Release): number | undefined {
  const found = releases.findIndex(
    (other) =>
      other.slug !== release.slug &&
      (other.originalTitle === track.name || other.title === track.name),
  )
  return found === -1 ? undefined : found
}
