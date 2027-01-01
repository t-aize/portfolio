import type { Diagram, Project } from '../schema'

/**
 * WYCK, the main project. The repository is private, so there is deliberately no `repository`
 * field: the page renders no link.
 *
 * How it came to be is told in Tom's words (December 2026): a sum done by hand, a first tool,
 * then one need after the other. The rest comes from the repository, read on 1 January 2027: the
 * stack (decisions 0001 and 0007, of 25 December 2026, which replaced the version entirely in
 * Rust), the path of a change (0003 and 0004), the relay (0021), the measures of the benchmarks
 * and the state of the roadmap.
 *
 * It sells nothing. What is not built is said to be so, and nothing is said here of the price, of
 * the plans, or of how the accounts are protected.
 */
const architecture: Diagram = [
  {
    nodes: [
      {
        name: { fr: 'Application de bureau et web', en: 'Desktop and web app' },
        detail: { fr: 'React, Tauri, cœur en Rust', en: 'React, Tauri, Rust core' },
      },
    ],
    links: [
      { label: { fr: 'toutes les écritures', en: 'every write' }, to: 'down' },
      { label: { fr: 'les changements, en direct', en: 'changes, live' }, to: 'up' },
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'API', en: 'API' },
        detail: { fr: 'Bun, Effect', en: 'Bun, Effect' },
      },
      {
        name: { fr: 'Gateway', en: 'Gateway' },
        detail: { fr: 'WebSocket, aucune règle métier', en: 'WebSocket, no business rule' },
      },
    ],
    links: [
      {
        label: { fr: 'le changement et son événement', en: 'the change and its event' },
        to: 'down',
      },
      { label: { fr: 'le flux de chaque compte', en: 'the stream of each account' }, to: 'up' },
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'PostgreSQL', en: 'PostgreSQL' },
        detail: { fr: 'ce qui fait foi', en: 'the source of truth' },
      },
      {
        name: { fr: 'Redis', en: 'Redis' },
        detail: { fr: 'peut être perdu', en: 'can be lost' },
      },
    ],
    links: [
      { label: { fr: 'les événements en attente', en: 'the waiting events' }, to: 'down' },
      { label: { fr: 'dans l’ordre', en: 'in order' }, to: 'up' },
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'Worker', en: 'Worker' },
        detail: {
          fr: 'relaie les événements, fait les tâches de fond',
          en: 'relays the events, runs the background jobs',
        },
      },
    ],
  },
]

export const wyck: Project = {
  slug: 'wyck',
  title: 'Wyck',
  year: 2026,
  status: 'in-progress',
  stack: ['TypeScript', 'Bun', 'Effect', 'React', 'Tauri', 'Rust', 'PostgreSQL', 'Redis'],
  summary: {
    fr: 'Un terminal de trading pour le bureau et le web, synchronisé en direct entre les appareils. Je le construis seul.',
    en: 'A trading terminal for desktop and web, kept in sync live between devices. I am building it alone.',
  },
  body: {
    fr: [
      {
        heading: 'Le problème',
        text: 'Avant chaque position, il faut calculer sa taille : combien acheter ou vendre pour que le stop coûte la somme prévue, et pas plus. Je refaisais ce calcul à chaque fois, et je perdais du temps. J’ai d’abord écrit Aurum, un petit terminal en ligne de commande relié à cTrader, avec TradingView sur un deuxième écran. C’était mieux, mais encore trop lent.',
      },
      {
        heading: 'Ce que je construis',
        text: 'Tout au même endroit : un terminal, un journal de trading qui se remplit tout seul, et un copieur pour reporter une position d’un compte à l’autre. Un essai sur le web ramait, alors j’ai écrit une application native en Rust, avec GPUI. Une alpha a suivi en neuf jours, application et site compris. Elle a montré que l’idée marchait, mais elle était très instable. Je refais donc tout proprement, sur une base neuve.',
      },
      {
        heading: 'L’architecture',
        text: 'Un changement entre par une seule porte, l’API, et revient sur chaque appareil par la gateway. Chaque service peut redémarrer ou tomber sans les autres.',
        diagram: architecture,
      },
      {
        heading: 'Les choix',
        points: [
          {
            title: 'TypeScript partout, Rust au cœur de l’application',
            text: 'L’alpha avait un serveur en TypeScript et une application en Rust, avec des types recopiés à la main. J’ai aussi essayé tout en Rust. Maintenant, le serveur, le web et le bureau partagent les mêmes contrats, écrits une fois avec Effect. Rust garde ce qu’une page web ne doit pas tenir.',
          },
          {
            title: 'Tauri plutôt que GPUI',
            text: 'J’ai mesuré les deux. La version GPUI prenait environ deux fois moins de processeur et trois fois moins de mémoire, mais c’était une deuxième interface à écrire et à maintenir, seul. Tauri restait fluide sous la charge : j’ai choisi une seule interface.',
          },
          {
            title: 'Un changement et son événement, ensemble',
            text: 'Les deux sont enregistrés dans la même transaction, avec un numéro qui se suit pour chaque compte. Ils ne peuvent pas se contredire, et un appareil qui se reconnecte reprend à son dernier numéro. Le prix : un service de plus, qui relaie les événements.',
          },
        ],
      },
      {
        heading: 'La difficulté',
        text: 'Ce relais était un point faible. Avec un seul worker actif, il suffisait qu’il se fige pour arrêter le direct de tous les comptes, de 10 à 18 secondes dans mes essais. Maintenant, tous les workers relaient, et chacun ne verrouille que les comptes qu’il traite. Si l’un d’eux se fige, ses comptes attendent 5 secondes et les autres 0,2. Le verrou évite seulement du travail en double : c’est Redis qui garde l’ordre, en refusant un numéro déjà passé.',
      },
      {
        heading: 'Les mesures',
        measures: [
          {
            value: '180',
            label:
              'images par seconde avec Tauri, pour 100 000 événements de marché simulés par seconde',
          },
          {
            value: '3 451',
            label: 'ordres par seconde à travers toute la chaîne, sur un seul fil d’exécution',
          },
          { value: '521', label: 'tests qui passent par les vraies bases' },
          {
            value: '29',
            label: 'exercices de panne : on coupe une partie, rien ne doit se perdre',
          },
        ],
        text: 'Les deux premières viennent de prototypes, mesurés une seule fois sur mon ordinateur avant de choisir la base : ce sont des ordres de grandeur.',
      },
      {
        heading: 'Où ça en est',
        text: 'Le compte, ses appareils, l’abonnement et la synchronisation en direct marchent sur mon ordinateur, avec des paiements simulés. Les marchés et les ordres ne sont pas encore dans cette nouvelle version. Je compte vendre Wyck par abonnement à partir de 2027, sous mon statut d’auto-entrepreneur. Le dépôt est donc privé, sans lien ni capture pour l’instant.',
      },
    ],
    en: [
      {
        heading: 'The problem',
        text: 'Before every position, its size has to be worked out: how much to buy or sell so that the stop costs the planned amount, and no more. I did that sum again each time, and I was losing time. First I wrote Aurum, a small command-line terminal connected to cTrader, with TradingView on a second screen. It was better, but still too slow.',
      },
      {
        heading: 'What I am building',
        text: 'Everything in one place: a terminal, a trading journal that fills itself in, and a copier to carry a position over from one account to another. An attempt on the web lagged, so I wrote a native app in Rust, with GPUI. An alpha followed in nine days, app and website included. It showed that the idea worked, but it was very unstable. So I am rebuilding everything properly, on a new base.',
      },
      {
        heading: 'The architecture',
        text: 'A change goes in through a single door, the API, and comes back to every device through the gateway. Each service can restart or fail without the others.',
        diagram: architecture,
      },
      {
        heading: 'The choices',
        points: [
          {
            title: 'TypeScript everywhere, Rust at the core of the app',
            text: 'The alpha had a server in TypeScript and an app in Rust, with types copied by hand. I also tried everything in Rust. Now the server, the web and the desktop share the same contracts, written once with Effect. Rust keeps what a web page must not hold.',
          },
          {
            title: 'Tauri rather than GPUI',
            text: 'I measured both. The GPUI version used about half the processor and a third of the memory, but it was a second interface to write and maintain, alone. Tauri stayed smooth under load: I chose a single interface.',
          },
          {
            title: 'A change and its event, together',
            text: 'Both are saved in the same transaction, with a number that counts up for each account. They cannot contradict each other, and a device that reconnects resumes from its last number. The price: one more service, which relays the events.',
          },
        ],
      },
      {
        heading: 'The hard part',
        text: 'That relay was a weak point. With a single active worker, it only had to freeze to stop the live updates of every account, for 10 to 18 seconds in my tests. Now every worker relays, and each one locks only the accounts it is handling. If one of them freezes, its accounts wait 5 seconds and the others 0.2. The lock only avoids doing work twice: it is Redis that keeps the order, by refusing a number that has already gone by.',
      },
      {
        heading: 'The measures',
        measures: [
          {
            value: '180',
            label: 'frames per second with Tauri, under 100,000 simulated market events per second',
          },
          {
            value: '3,451',
            label: 'orders per second through the whole chain, on a single thread',
          },
          { value: '521', label: 'tests that go through the real databases' },
          { value: '29', label: 'failure drills: one part is cut, and nothing may be lost' },
        ],
        text: 'The first two come from prototypes, measured once on my computer before choosing the base: they are orders of magnitude.',
      },
      {
        heading: 'Where it stands',
        text: 'The account, its devices, the subscription and the live sync work on my computer, with simulated payments. Markets and orders are not in this new version yet. I plan to sell Wyck by subscription from 2027, as a self-employed developer. So the repository is private, with no link or screenshot for now.',
      },
    ],
  },
}
