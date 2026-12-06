import type { Project } from '../schema'

/**
 * WYCK, the main project. The repository is private, so there is deliberately no `repository`
 * field: the page renders no link.
 *
 * What it is, in Tom's words: the design, development and subscription sales of software for
 * visualising and analysing financial markets, for individuals and professionals. The stack
 * comes from the repository (desktop app in Rust with GPUI; server and website in TypeScript).
 */
export const wyck: Project = {
  slug: 'wyck',
  title: 'Wyck',
  year: 2026,
  status: 'in-progress',
  stack: ['Rust', 'GPUI', 'TypeScript'],
  summary: {
    fr: 'Un terminal de trading : visualiser et analyser les marchés financiers. Mon projet principal.',
    en: 'A trading terminal: to see and analyse financial markets. My main project.',
  },
  body: {
    fr: [
      'Wyck est un logiciel de visualisation et d’analyse des marchés financiers, un terminal de trading, pour les particuliers comme pour les professionnels.',
      'L’application est écrite en Rust, avec GPUI. Le serveur et le site sont en TypeScript. Tout vit dans un seul dépôt.',
      'Je le conçois et je le développe seul, et je le commercialiserai par abonnement à partir de 2027, sous mon statut d’auto-entrepreneur. C’est le projet qui m’occupe le plus en ce moment, et celui où j’apprends le plus.',
      'Le dépôt est privé, donc sans lien ni capture pour l’instant. J’en dirai plus quand ce sera prêt.',
    ],
    en: [
      'Wyck is software for visualising and analysing financial markets, a trading terminal, for individuals and professionals alike.',
      'The app is written in Rust, with GPUI. The server and the website are in TypeScript. Everything lives in a single repository.',
      'I design and build it on my own, and I will sell it by subscription from 2027, as a self-employed developer. It is where most of my time goes right now, and where I learn the most.',
      'The repository is private, so there is no link or screenshot for now. I will say more when it is ready.',
    ],
  },
}
