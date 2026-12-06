import type { Project } from '../schema'

/**
 * WYCK, the main project. The repository is private, so there is deliberately no `repository`
 * field: the page renders no link.
 *
 * TODO(tom): validate this wording. It is inferred from the repository description and README
 * only (a native trading terminal for cTrader; desktop app in Rust with GPUI; server and website
 * in TypeScript). Remove anything you would rather not say in public.
 */
export const wyck: Project = {
  slug: 'wyck',
  title: 'Wyck',
  year: 2026,
  status: 'in-progress',
  stack: ['Rust', 'GPUI', 'TypeScript'],
  summary: {
    fr: 'Un terminal de trading natif pour cTrader. Mon projet principal, en cours.',
    en: 'A native trading terminal for cTrader. My main project, in progress.',
  },
  body: {
    fr: [
      'Wyck est un terminal de trading de bureau. Il est pensé pour aller vite.',
      'L’application est écrite en Rust, avec GPUI. Le serveur et le site sont en TypeScript. Tout vit dans un seul dépôt.',
      'J’y travaille en tant qu’auto-entrepreneur. C’est le projet qui m’occupe le plus en ce moment, et celui où j’apprends le plus.',
      'Le dépôt est privé, donc sans lien ni capture pour l’instant. J’en dirai plus quand ce sera prêt.',
    ],
    en: [
      'Wyck is a desktop trading terminal. It is built for speed.',
      'The app is written in Rust, with GPUI. The server and the website are in TypeScript. Everything lives in a single repository.',
      'I work on it as a self-employed developer. It is where most of my time goes right now, and where I learn the most.',
      'The repository is private, so there is no link or screenshot for now. I will say more when it is ready.',
    ],
  },
}
