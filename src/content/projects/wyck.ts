import type { Project } from '../schema'

/**
 * WYCK, the main project. The repository is private, so there is deliberately no `repository`
 * field: the page renders no link.
 *
 * The page tells how it came to be, in Tom's words (December 2026): a sum done by hand, a first
 * tool, then one need after the other. It sells nothing. What is not finished is said to be so,
 * and nothing here goes further than what Tom told: no broker, no price, no plan of the features.
 * The stack comes from the repository (desktop app in Rust with GPUI, services in Rust with Axum,
 * websites in TypeScript with React), read again in December 2026.
 */
export const wyck: Project = {
  slug: 'wyck',
  title: 'Wyck',
  year: 2026,
  status: 'in-progress',
  stack: ['Rust', 'GPUI', 'PostgreSQL', 'Redis', 'TypeScript', 'Docker'],
  summary: {
    fr: 'Je perdais trop de temps à calculer la taille de mes positions. J’ai fini par écrire mon propre terminal de trading.',
    en: 'I was losing too much time working out the size of my positions. I ended up writing my own trading terminal.',
  },
  body: {
    fr: [
      {
        heading: 'Un calcul',
        text: 'Avant chaque position, il faut calculer sa taille : combien acheter ou vendre pour que le stop coûte la somme prévue, et pas plus. Je refaisais ce calcul à chaque fois, et je perdais du temps.',
      },
      {
        heading: 'Aurum',
        text: 'J’ai donc écrit Aurum, « or » en latin : un petit terminal en ligne de commande, fait avec OpenTUI et relié à cTrader par MCP. Il calculait la taille et prenait la position. Je travaillais avec deux écrans, TradingView d’un côté, Aurum de l’autre. C’était mieux, mais encore trop lent.',
      },
      {
        heading: 'Wyck',
        text: 'Il fallait tout au même endroit. Un essai sur le web ramait, alors j’ai écrit une application native en Rust, avec GPUI, qui dessine toute l’interface avec la carte graphique. Au début, il n’y avait qu’elle, sans serveur. Le projet était open source : j’ai vu que ça marchait et que des gens s’y intéressaient. Je l’ai ensuite fermé pour en faire Wyck.',
      },
      {
        heading: 'La difficulté',
        text: 'Montrer que le produit pouvait marcher a été rapide : une alpha en neuf jours, application et site compris. Les deux fonctionnaient bien et restaient synchronisés. La rendre solide est un autre travail : elle était très instable, et la sécurité restait à faire. Je refais donc tout proprement, en Rust.',
      },
      {
        heading: 'Le journal',
        text: 'Je tenais mon journal de trading dans Notion, à la main, ou en demandant à Claude de le remplir. Là aussi, je perdais du temps, et je cherchais un outil pour ça. Autant que le terminal s’en charge : c’est lui qui sait ce que j’ai fait.',
      },
      {
        heading: 'Le copieur',
        text: 'On me demandait aussi un copieur, pour reporter une position d’un compte à l’autre. Avec plusieurs comptes, il faut pouvoir les ranger en groupes. Le projet a grandi comme ça, un besoin après l’autre.',
      },
      {
        heading: 'Où ça en est',
        text: 'Wyck a maintenant un serveur, en Rust lui aussi, avec PostgreSQL et Redis, et des sites en TypeScript avec React. Le journal et le copieur sont encore en chantier. Je travaille seul dessus, et je compte le vendre par abonnement à partir de 2027, sous mon statut d’auto-entrepreneur. Le dépôt est privé, donc sans lien ni capture pour l’instant.',
      },
    ],
    en: [
      {
        heading: 'A sum',
        text: 'Before every position, its size has to be worked out: how much to buy or sell so that the stop costs the planned amount, and no more. I did that sum again each time, and I was losing time.',
      },
      {
        heading: 'Aurum',
        text: 'So I wrote Aurum, Latin for "gold": a small command-line terminal, made with OpenTUI and connected to cTrader through MCP. It worked out the size and took the position. I worked with two screens, TradingView on one side, Aurum on the other. It was better, but still too slow.',
      },
      {
        heading: 'Wyck',
        text: 'Everything had to be in one place. An attempt on the web lagged, so I wrote a native app in Rust, with GPUI, which draws the whole interface on the graphics card. At first there was only the app, with no server. The project was open source: I saw that it worked and that people were interested. I then closed it to turn it into Wyck.',
      },
      {
        heading: 'The hard part',
        text: 'Showing that the product could work was quick: an alpha in nine days, app and website included. Both ran well and stayed in sync. Making it solid is another job: it was very unstable, and its security was still to be done. So I am rebuilding everything properly, in Rust.',
      },
      {
        heading: 'The journal',
        text: 'I kept my trading journal in Notion, by hand, or by asking Claude to fill it in. I was losing time there too, and I was looking for a tool to do it. The terminal might as well take care of it: it is the one that knows what I did.',
      },
      {
        heading: 'The copier',
        text: 'People were also asking me for a copier, to carry a position over from one account to another. With several accounts, you need to sort them into groups. The project grew like that, one need after the other.',
      },
      {
        heading: 'Where it stands',
        text: 'Wyck now has a server, in Rust too, with PostgreSQL and Redis, and websites in TypeScript with React. The journal and the copier are still being built. I work on it alone, and I plan to sell it by subscription from 2027, as a self-employed developer. The repository is private, so there is no link or screenshot for now.',
      },
    ],
  },
}
