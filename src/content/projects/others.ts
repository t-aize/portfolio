/**
 * Other projects: work that is not in the catalogue because it has no page of its own.
 *
 * These three were listed on the previous version of this site (September 2026) and are
 * private, so they have no link: a title, the tools, and the sentence that described them
 * there. They are listed under the catalogue, on both sides of the site.
 *
 * TODO(tom): these come from your old site. Remove any you would rather not show, and check
 * that the descriptions still hold.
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
    id: 'odm',
    title: 'ODM monitoring',
    stack: ['Next.js', 'tRPC', 'Drizzle', 'SQLite'],
    summary: {
      fr: 'La supervision en temps réel du réseau d’un site industriel, refaite pendant mon stage chez Alstom.',
      en: 'Real-time monitoring of the network of an industrial site, rebuilt during my internship at Alstom.',
    },
  },
  {
    id: 'aurum',
    title: 'Aurum',
    stack: ['Bun', 'TypeScript', 'OpenTUI', 'Effect'],
    summary: {
      fr: 'Un panneau de trading sur l’or, dans le terminal, branché sur cTrader.',
      en: 'A gold trading panel, in the terminal, connected to cTrader.',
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
