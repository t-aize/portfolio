/**
 * The catalogue: every project shown on the site, in playing order.
 *
 * The order of this array is the tracklist. Track numbers ("01", "02" and so on) are derived from it,
 * so reordering or inserting a project never leaves a stale number behind.
 *
 * Selection rule: public repositories of github.com/t-aize, plus Wyck and ODM, which are private
 * and therefore described without a link. Other private work is listed under the catalogue
 * (others.ts) or deliberately absent.
 */
import type { Project } from '../schema'
import { all4sport } from './all4sport.ts'
import { borningChallenge } from './borning-challenge.ts'
import { cvault } from './cvault.ts'
import { odm } from './odm.ts'
import { portfolio } from './portfolio.ts'
import { wyck } from './wyck.ts'

export const projects: readonly Project[] = [
  wyck,
  odm,
  portfolio,
  cvault,
  all4sport,
  borningChallenge,
]

/** A project together with its place in the tracklist. */
export interface Track {
  readonly project: Project
  /** Two-digit, one-based position: "01" for the first track. */
  readonly number: string
  readonly previous: Project | undefined
  readonly next: Project | undefined
}

/** Formats a zero-based index as a track number. */
export function trackNumber(index: number): string {
  return String(index + 1).padStart(2, '0')
}

/** Finds a project by slug, with its neighbours for the previous/next navigation. */
export function findTrack(slug: string): Track | undefined {
  const index = projects.findIndex((project) => project.slug === slug)
  const project = projects[index]
  if (project === undefined) return undefined
  return {
    project,
    number: trackNumber(index),
    previous: projects[index - 1],
    next: projects[index + 1],
  }
}
