import type { Diagram, Project } from '../schema'

/**
 * ODM, the network monitoring tool of an Alstom site, built over two internships.
 *
 * The repository stays private: no `repository` field, so the page renders no link, and no code
 * is quoted. The rest can be told: the stack, the decisions, and the numbers of its
 * architecture document (the load test is `pnpm test:load`, on made-up devices). No host,
 * address, building or internal name is printed, and nothing on how the tool is secured.
 *
 * Dates: first internship in June and July 2026 (first version on Next.js, tRPC, Drizzle and
 * SQLite), second from 16 November to 18 December 2026 (the rebuild, version 1.0.0 on
 * 21 November 2026). The project ended with that internship and is archived since.
 */
const architecture: Diagram = [
  {
    nodes: [
      {
        name: { fr: 'Navigateur', en: 'Browser' },
        detail: { fr: 'React, TanStack, derrière Caddy', en: 'React, TanStack, behind Caddy' },
      },
    ],
    links: [
      { label: { fr: 'les requêtes', en: 'requests' }, to: 'down' },
      { label: { fr: 'les états, en direct', en: 'states, live' }, to: 'up' },
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'API', en: 'API' },
        detail: { fr: 'NestJS, oRPC, Better Auth', en: 'NestJS, oRPC, Better Auth' },
      },
    ],
    links: [
      { label: { fr: 'lit et modifie', en: 'reads and edits' }, to: 'down' },
      { label: { fr: 'ce qui vient de changer', en: 'what has just changed' }, to: 'up' },
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'PostgreSQL', en: 'PostgreSQL' },
        detail: {
          fr: 'inventaire, et historique avec TimescaleDB',
          en: 'inventory, and history with TimescaleDB',
        },
      },
      {
        name: { fr: 'Redis', en: 'Redis' },
        detail: { fr: 'files de tâches, messages', en: 'job queues, messages' },
      },
    ],
    links: [
      { label: { fr: 'les mesures', en: 'measurements' }, to: 'up' },
      { label: { fr: 'les contrôles à faire', en: 'checks to run' }, to: 'down' },
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'Worker', en: 'Worker' },
        detail: {
          fr: 'NestJS, BullMQ, fping : contrôles, pannes, alertes',
          en: 'NestJS, BullMQ, fping: checks, failures, alerts',
        },
      },
    ],
    links: [{ label: { fr: 'ping', en: 'ping' }, to: 'down' }],
  },
  {
    nodes: [
      {
        name: { fr: 'Plus de 600 équipements', en: 'More than 600 devices' },
        detail: { fr: 'dans plusieurs bâtiments', en: 'in several buildings' },
      },
    ],
  },
]

export const odm: Project = {
  slug: 'odm',
  title: 'ODM',
  year: 2026,
  status: 'archived',
  stack: ['TypeScript', 'React', 'NestJS', 'oRPC', 'TimescaleDB', 'Redis', 'Docker'],
  summary: {
    fr: 'La supervision de plus de 600 équipements réseau d’un site Alstom, refaite sur deux stages.',
    en: 'Monitoring for more than 600 network devices at an Alstom site, rebuilt over two internships.',
  },
  body: {
    fr: [
      {
        heading: 'Le problème',
        text: 'Plus de 600 équipements réseau sont répartis sur plusieurs bâtiments. Quand l’un d’eux ne répond plus, il faut savoir lequel, où il se trouve, et si c’est vraiment une panne.',
      },
      {
        heading: 'Ce que j’ai construit',
        text: 'ODM montre en direct ce qui répond, ce qui ralentit et ce qui est tombé, place chaque équipement sur le plan de son étage, garde l’historique et prévient les bonnes personnes. Au premier stage, en juin et juillet 2026, c’était une seule application, en Next.js avec tRPC, Drizzle et SQLite. Au second, de novembre à décembre 2026, j’ai repris le projet et refait toute l’infrastructure.',
      },
      {
        heading: 'L’architecture',
        text: 'Deux services se partagent le travail : l’API répond au navigateur, le worker surveille le réseau. Ils ne se parlent pas directement, mais par Redis et par la base.',
        diagram: architecture,
      },
      {
        heading: 'Les choix',
        points: [
          {
            title: 'Le ping, et rien d’autre',
            text: 'Aucun agent à installer, rien à configurer sur les équipements. En échange, ODM sait si un équipement répond et en combien de temps, mais pas ce qui se passe à l’intérieur.',
          },
          {
            title: 'Un worker à part',
            text: 'Une page lente ne peut pas retarder un contrôle, puisque ce n’est pas le même service qui s’en occupe. En échange, il y a un processus de plus à surveiller.',
          },
          {
            title: 'TimescaleDB plutôt qu’une deuxième base',
            text: 'Les mesures s’accumulent sans fin. TimescaleDB les compresse et prépare des résumés pour les longues périodes, sans quitter PostgreSQL. En échange, la base dépend d’une extension.',
          },
        ],
      },
      {
        heading: 'La difficulté',
        text: 'Un ping perdu est normal, et un switch en panne fait taire tout ce qui est branché derrière lui. Un équipement n’est donc déclaré en panne qu’après trois contrôles de suite sans réponse, et quand un switch tombe, les équipements derrière lui ne déclenchent qu’une seule alerte. En échange, l’inventaire doit dire correctement quel équipement dépend de quel autre. Ce que j’en retiens : une bonne alerte est une alerte confirmée.',
      },
      {
        heading: 'Le résultat',
        measures: [
          { value: '600+', label: 'équipements surveillés' },
          { value: '90 s', label: 'environ, pour confirmer une panne' },
          {
            value: '290 ms',
            label: 'environ, pour qu’un changement arrive à l’écran, dans 95 % des cas',
          },
          { value: '0', label: 'message perdu, sur 75 000 envoyés pendant le test' },
        ],
        text: 'Les deux derniers chiffres viennent d’un test de charge sur un ordinateur de développement : 600 équipements inventés changent d’état en même temps, devant 25 écrans ouverts. Il ne mesure pas les pings eux-mêmes, qui demandent un vrai réseau. Tout s’installe en une commande, avec Docker Compose. Le projet s’est achevé avec le second stage : il est terminé, et archivé. Son code reste privé.',
      },
    ],
    en: [
      {
        heading: 'The problem',
        text: 'More than 600 network devices are spread over several buildings. When one of them stops answering, you need to know which one, where it is, and whether it is really a failure.',
      },
      {
        heading: 'What I built',
        text: 'ODM shows live what answers, what slows down and what is down, places each device on the plan of its floor, keeps the history and alerts the right people. In the first internship, in June and July 2026, it was a single application, in Next.js with tRPC, Drizzle and SQLite. In the second, from November to December 2026, I took the project back and rebuilt the whole infrastructure.',
      },
      {
        heading: 'The architecture',
        text: 'Two services share the work: the API answers the browser, the worker watches the network. They do not talk to each other directly, but through Redis and the database.',
        diagram: architecture,
      },
      {
        heading: 'The choices',
        points: [
          {
            title: 'Ping, and nothing else',
            text: 'No agent to install, nothing to configure on the devices. In return, ODM knows whether a device answers and how fast, but not what goes on inside it.',
          },
          {
            title: 'A separate worker',
            text: 'A slow page cannot delay a check, since another service takes care of it. In return, there is one more process to watch.',
          },
          {
            title: 'TimescaleDB rather than a second database',
            text: 'Measurements pile up without end. TimescaleDB compresses them and prepares summaries for long periods, without leaving PostgreSQL. In return, the database depends on an extension.',
          },
        ],
      },
      {
        heading: 'The hard part',
        text: 'A lost ping is normal, and a switch that fails silences everything plugged in behind it. So a device is only declared down after three checks in a row without an answer, and when a switch fails, the devices behind it raise a single alert. In return, the inventory has to say correctly which device depends on which. What I take from it: a good alert is a confirmed one.',
      },
      {
        heading: 'The result',
        measures: [
          { value: '600+', label: 'devices watched' },
          { value: '90 s', label: 'or so, to confirm a failure' },
          { value: '290 ms', label: 'or so, for a change to reach the screen, in 95% of cases' },
          { value: '0', label: 'messages lost, out of 75,000 sent during the test' },
        ],
        text: 'The last two numbers come from a load test on a development machine: 600 made-up devices change state at the same time, in front of 25 open screens. It does not measure the pings themselves, which need a real network. Everything installs with one command, with Docker Compose. The project ended with the second internship: it is finished, and archived. Its code stays private.',
      },
    ],
  },
}
