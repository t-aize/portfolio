import type { Project } from '../schema'
import { site } from '../site.ts'

/**
 * This site, listed as a track of its own. Said plainly: the design carries the idea.
 *
 * The passage on the background tells what the comment of `features/backdrop/shader.ts` explains.
 */
export const portfolio: Project = {
  slug: 'portfolio',
  title: 'Portfolio',
  year: 2026,
  status: 'in-progress',
  stack: ['TypeScript', 'TanStack Start', 'React 19', 'Tailwind CSS 4', 'Motion', 'Bun'],
  summary: {
    fr: 'Le site que vous lisez : statique, bilingue, sans traceur, avec un fond écrit en WebGL.',
    en: 'The site you are reading: static, bilingual, no tracker, with a background written in WebGL.',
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
        text: 'Ce qui se manipule (le disque de l’accueil, les démos, la pile de pochettes) utilise Motion. Le reste des animations est en CSS.',
      },
      {
        heading: 'La difficulté',
        text: 'Le fond est dessiné par la carte graphique, et sur les téléphones et les ordinateurs portables il se cassait en carreaux. Il part de nombres tirés au hasard, que je calculais avec des nombres à virgule : chaque carte graphique les arrondit à sa façon, et deux cases voisines ne s’accordaient plus sur leur coin commun. J’ai refait ce calcul avec des nombres entiers, qui sont exacts. Toutes les cartes graphiques dessinent maintenant la même image.',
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
        text: 'What you can handle (the record of the home page, the demos, the stack of covers) uses Motion. The other animations are in CSS.',
      },
      {
        heading: 'The hard part',
        text: 'The background is drawn by the graphics card, and on phones and laptops it broke into tiles. It starts from random numbers, which I computed with decimal numbers: each graphics card rounds them in its own way, and two neighbouring cells no longer agreed on the corner they share. I rewrote that sum with whole numbers, which are exact. Every graphics card now draws the same picture.',
      },
      {
        heading: 'The code',
        text: 'The code is public and commented. The colophon gives the credits.',
      },
    ],
  },
  repository: site.links.repository,
  reading: [
    {
      path: 'src/features/backdrop/shader.ts',
      why: {
        fr: 'Le fond : le même dessin sur toutes les cartes graphiques.',
        en: 'The background: the same picture on every graphics card.',
      },
    },
    {
      path: 'scripts/csp.ts',
      why: {
        fr: 'La politique de sécurité, calculée puis vérifiée à chaque construction.',
        en: 'The security policy, worked out and then checked at every build.',
      },
    },
    {
      path: 'src/features/listening/diffraction.ts',
      why: {
        fr: 'Le reflet d’un CD, calculé à partir de la physique de la lumière.',
        en: 'The gleam of a CD, worked out from the physics of light.',
      },
    },
    {
      path: 'tests/content/content.test.ts',
      why: {
        fr: 'Les textes sont testés eux aussi : une traduction oubliée se voit tout de suite.',
        en: 'The texts are tested too: a forgotten translation shows at once.',
      },
    },
  ],
}
