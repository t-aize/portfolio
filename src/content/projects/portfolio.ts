import type { Project } from '../schema'
import { site } from '../site.ts'

/** This site, listed as a track of its own. Said plainly: the design carries the idea. */
export const portfolio: Project = {
  slug: 'portfolio',
  title: 'Portfolio',
  year: 2026,
  status: 'in-progress',
  stack: ['TypeScript', 'TanStack Start', 'React 19', 'Tailwind CSS 4', 'Motion', 'Bun'],
  summary: {
    fr: 'Le site que vous lisez.',
    en: 'The site you are reading.',
  },
  body: {
    fr: [
      {
        heading: 'L’envie',
        text: 'Je voulais un endroit calme, qui me ressemble, où ranger mes projets et la musique que j’écoute.',
      },
      {
        heading: 'Le site',
        text: 'Le site est statique. Chaque page est rendue en HTML à la construction, en français et en anglais. Il n’y a pas de serveur et rien ne vous suit.',
      },
      {
        heading: 'Le mouvement',
        text: 'Ce qui se manipule (le disque de l’accueil, les démos, la pile de pochettes) utilise Motion. Le reste des animations est en CSS, avec un seul shader pour le fond.',
      },
      {
        heading: 'Le code',
        text: 'Le code est public et commenté. Le colophon donne les crédits.',
      },
    ],
    en: [
      {
        heading: 'The wish',
        text: 'I wanted a calm place that feels like me, to keep my projects and the music I listen to.',
      },
      {
        heading: 'The site',
        text: 'The site is static. Every page is rendered to HTML at build time, in French and in English. There is no server and nothing tracks you.',
      },
      {
        heading: 'The motion',
        text: 'What you can handle (the record of the home page, the demos, the stack of covers) uses Motion. The other animations are in CSS, with a single shader for the background.',
      },
      {
        heading: 'The code',
        text: 'The code is public and commented. The colophon gives the credits.',
      },
    ],
  },
  repository: site.links.repository,
}
