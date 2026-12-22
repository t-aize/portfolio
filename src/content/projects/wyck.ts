import type { Project } from '../schema'

/**
 * WYCK, the main project. The repository is private, so there is deliberately no `repository`
 * field: the page renders no link.
 *
 * What it is, in Tom's words: the design, development and subscription sales of software for
 * visualising and analysing financial markets, for individuals and professionals. The stack
 * comes from the repository (desktop app in Rust with GPUI, services in Rust with Axum, websites in TypeScript with React),
 * read again in December 2026.
 */
export const wyck: Project = {
  slug: 'wyck',
  title: 'Wyck',
  year: 2026,
  status: 'in-progress',
  stack: ['Rust', 'GPUI', 'PostgreSQL', 'Redis', 'TypeScript', 'Docker'],
  summary: {
    fr: 'Un terminal de trading : visualiser et analyser les marchés financiers. Mon projet principal.',
    en: 'A trading terminal: to see and analyse financial markets. My main project.',
  },
  body: {
    fr: [
      {
        heading: 'Le projet',
        text: 'Wyck est un logiciel de visualisation et d’analyse des marchés financiers, un terminal de trading, pour les particuliers comme pour les professionnels.',
      },
      {
        heading: 'Le problème',
        text: 'Tout a commencé avec Aurum, un petit terminal en ligne de commande écrit avec OpenTUI, pour suivre mes positions sur cTrader et calculer leur taille automatiquement. Je passais mon temps à basculer entre Aurum et TradingView : j’ai voulu un seul outil pour les deux.',
      },
      {
        heading: 'Le choix',
        text: 'J’ai d’abord essayé un terminal web, mais il ramait. Je suis passé à une application native en Rust, avec GPUI, qui dessine toute l’interface avec la carte graphique. Le serveur est en Rust lui aussi, avec PostgreSQL et Redis. Les sites sont en TypeScript, avec React.',
      },
      {
        heading: 'Le code',
        text: 'Le projet a d’abord été open source. Je l’ai ensuite fermé, et il est devenu Wyck.',
      },
      {
        heading: 'Où ça en est',
        text: 'Je le conçois et je le développe seul, et je le commercialiserai par abonnement à partir de 2027, sous mon statut d’auto-entrepreneur. C’est le projet qui m’occupe le plus en ce moment, et celui où j’apprends le plus. Le dépôt est privé, donc sans lien ni capture pour l’instant. J’en dirai plus quand ce sera prêt.',
      },
    ],
    en: [
      {
        heading: 'The project',
        text: 'Wyck is software for visualising and analysing financial markets, a trading terminal, for individuals and professionals alike.',
      },
      {
        heading: 'The problem',
        text: 'It all started with Aurum, a small command-line terminal written with OpenTUI, to follow my positions on cTrader and size them automatically. I kept switching between Aurum and TradingView: I wanted one tool for both.',
      },
      {
        heading: 'The choice',
        text: 'I first tried a web terminal, but it lagged. I moved to a native app in Rust, with GPUI, which draws the whole interface on the graphics card. The server is in Rust too, with PostgreSQL and Redis. The websites are in TypeScript, with React.',
      },
      {
        heading: 'The code',
        text: 'The project was open source at first. Then I closed it, and it became Wyck.',
      },
      {
        heading: 'Where it stands',
        text: 'I design and build it on my own, and I will sell it by subscription from 2027, as a self-employed developer. It is where most of my time goes right now, and where I learn the most. The repository is private, so there is no link or screenshot for now. I will say more when it is ready.',
      },
    ],
  },
}
