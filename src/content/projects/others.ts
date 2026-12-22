/**
 * Other projects: work that is not in the catalogue because it has no page of its own.
 *
 * These were listed on the previous version of this site (September 2026) and are private,
 * so they have no link: a title, the tools, and the sentence that described them
 * there. They are listed under the catalogue, on both sides of the site.
 *
 * Checked by Tom (December 2026). Aurum is where Wyck began: see the Wyck page.
 */
import type { Localized } from '#/lib/locale'

export interface OtherProject {
  readonly id: string
  /** Proper noun, identical in every language. */
  readonly title: string
  readonly stack: readonly string[]
  readonly summary: Localized
}

export const otherProjects: readonly OtherProject[] = [
  {
    id: 'aurum',
    title: 'Aurum',
    stack: ['Bun', 'TypeScript', 'OpenTUI', 'Effect'],
    summary: {
      fr: 'Le premier pas vers Wyck, « or » en latin : un petit terminal en ligne de commande, relié à cTrader par MCP, qui calcule la taille d’une position et la prend.',
      en: 'The first step towards Wyck, Latin for "gold": a small command-line terminal, connected to cTrader through MCP, that sizes a position and takes it.',
    },
  },
  {
    id: 'zen',
    title: 'Zen',
    stack: ['Bun', 'TypeScript', 'Seyfert'],
    summary: {
      fr: 'Un bot Discord à tout faire : modération, utilitaires, commandes rangées par catégorie.',
      en: 'A do-everything Discord bot: moderation, utilities, commands sorted by category.',
    },
  },
]
