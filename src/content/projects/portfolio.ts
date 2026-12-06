import type { Project } from '../schema'
import { site } from '../site.ts'

/** This site, listed as a track of its own. Said plainly: the design carries the idea. */
export const portfolio: Project = {
  slug: 'portfolio',
  title: 'thisistom.dev',
  year: 2026,
  status: 'in-progress',
  stack: ['TypeScript', 'TanStack Start', 'React 19', 'Tailwind CSS 4', 'Bun'],
  summary: {
    fr: 'Le site que vous lisez.',
    en: 'The site you are reading.',
  },
  body: {
    fr: [
      'Je voulais un endroit calme, qui me ressemble, où ranger mes projets et la musique que j’écoute.',
      'Le site est statique. Chaque page est rendue en HTML à la construction, en français et en anglais. Il n’y a pas de serveur et rien ne vous suit.',
      'Les animations sont écrites en CSS, avec un seul shader pour le fond.',
      'Le code est public et commenté. Le colophon donne les crédits.',
    ],
    en: [
      'I wanted a calm place that feels like me, to keep my projects and the music I listen to.',
      'The site is static. Every page is rendered to HTML at build time, in French and in English. There is no server and nothing tracks you.',
      'The animations are written in CSS, with a single shader for the background.',
      'The code is public and commented. The colophon gives the credits.',
    ],
  },
  repository: site.links.repository,
}
