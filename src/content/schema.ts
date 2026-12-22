/**
 * Shapes of the site's content.
 *
 * Why typed TypeScript instead of Markdown or a CMS: there are five projects and four pages of
 * copy. Plain objects are enough, they need no dependency, and the compiler refuses a project
 * without an English summary or a link without a label. If a blog ever appears, MDX can sit next
 * to these files without changing them.
 */
import type { Localized } from '#/lib/locale'

/**
 * Where a project stands today.
 *
 * - `in-progress`: being worked on now.
 * - `archived`: finished or frozen, kept readable.
 */
export type ProjectStatus = 'in-progress' | 'archived'

/** One part of a project page: what it is about, in a few words, then the text. */
export interface Passage {
  readonly heading: string
  readonly text: string
}

/** One track of the catalogue. Track numbers are not stored: they come from the list order. */
export interface Project {
  /** URL segment under `/catalogue`. Also names the shared-element transition of the title. */
  readonly slug: string
  /** Proper noun, identical in every language. */
  readonly title: string
  readonly year: number
  readonly status: ProjectStatus
  /** Main technologies, most important first. Kept short: this is a record sleeve, not a CV. */
  readonly stack: readonly string[]
  /** One sentence, shown in the tracklist and used as the page description. */
  readonly summary: Localized
  /** The project page, told in order: the problem, the choices, what came out of it. */
  readonly body: Localized<readonly Passage[]>
  /**
   * Public source repository. Leave it out for private work: the page then says so in words
   * and renders no link at all.
   */
  readonly repository?: string
}

/** A Japanese word used on the site, with what a reviewer needs to check it. */
export interface JapaneseTerm {
  /** The text as rendered, always inside an element carrying `lang="ja"`. */
  readonly text: string
  /** Hepburn romanisation. */
  readonly reading: string
  /** What the word is meant to say. */
  readonly meaning: Localized
}
