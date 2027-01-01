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

/** A decision, in a few words, then why it was taken and what it costs. */
export interface Point {
  readonly title: string
  readonly text: string
}

/** A number worth printing large. Every one of them can be found in the repository. */
export interface Measure {
  readonly value: string
  readonly label: string
}

/** A box of an architecture drawing: a service, a store, a layer. */
export interface DiagramNode {
  readonly name: Localized
  /** What it is made of, or what it holds. */
  readonly detail: Localized
}

/** What travels between two rows of boxes, and which way. */
export interface DiagramLink {
  readonly label: Localized
  readonly to: 'down' | 'up'
}

/**
 * One row of an architecture drawing: one box across the page or two side by side, then what
 * links it to the row under it, one link per column (`undefined` leaves the column empty).
 */
export interface DiagramRow {
  readonly nodes: readonly [DiagramNode] | readonly [DiagramNode, DiagramNode]
  readonly links?: readonly (DiagramLink | undefined)[]
}

export type Diagram = readonly DiagramRow[]

/**
 * One part of a project page: what it is about, in a few words, then what there is to say.
 * The page prints what is there, in this order.
 */
export interface Passage {
  readonly heading: string
  readonly text?: string
  readonly diagram?: Diagram
  readonly points?: readonly Point[]
  readonly measures?: readonly Measure[]
}

/** A file of a public repository that is worth opening first, and why. */
export interface CodeLink {
  /** Path from the root of the repository. */
  readonly path: string
  /** Lines to point at, as GitHub writes them: "L578-L645". */
  readonly lines?: string
  readonly why: Localized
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
  /**
   * The project page, told in order: the problem, what was built, its architecture, the choices,
   * the hard part, what came out of it.
   */
  readonly body: Localized<readonly Passage[]>
  /**
   * Public source repository. Leave it out for private work: the page then says so in words
   * and renders no link at all.
   */
  readonly repository?: string
  /** Where to start reading. Only for a project with a `repository`. */
  readonly reading?: readonly CodeLink[]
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
