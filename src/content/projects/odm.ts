import type { Project } from '../schema'

/**
 * ODM, the network monitoring tool of an Alstom site, built over two internships.
 *
 * The repository is private and confidential: no `repository` field, so the page renders no
 * link, and nothing here goes deeper than its README and its architecture document already
 * say in general terms (the stack, the scale, the main decisions). No host, address, building
 * or internal name is printed.
 *
 * Dates: first internship in June and July 2026 (first version on Next.js, tRPC, Drizzle and
 * SQLite), second from 16 November to 18 December 2026 (the rebuild, version 1.0.0 on
 * 21 November 2026). The project ended with that internship and is archived since.
 */
export const odm: Project = {
  slug: 'odm',
  title: 'ODM',
  year: 2026,
  status: 'archived',
  stack: ['React', 'NestJS', 'oRPC', 'TimescaleDB', 'Redis', 'Docker'],
  summary: {
    fr: 'La supervision de plus de 600 équipements réseau d’un site Alstom, refaite sur deux stages.',
    en: 'Monitoring for more than 600 network devices at an Alstom site, rebuilt over two internships.',
  },
  body: {
    fr: [
      {
        heading: 'Le projet',
        text: 'ODM surveille plus de 600 équipements réseau répartis sur plusieurs bâtiments. Il montre en direct ce qui répond, ce qui ralentit et ce qui est tombé, place chaque équipement sur le plan de son étage, garde l’historique et prévient les bonnes personnes.',
      },
      {
        heading: 'Premier stage',
        text: 'Premier stage, en juin et juillet 2026 : j’ai refait l’outil de supervision du site. Une seule application, en Next.js avec tRPC, Drizzle et SQLite.',
      },
      {
        heading: 'Second stage',
        text: 'Second stage, de novembre à décembre 2026 : j’ai repris le projet et refait toute l’infrastructure. Une interface en React avec TanStack, une API NestJS avec oRPC et Better Auth, un service à part qui envoie les pings avec fping et BullMQ, PostgreSQL et TimescaleDB pour l’historique, Redis entre les deux. Le tout s’installe en une commande avec Docker Compose, derrière Caddy. Le projet s’est achevé avec ce stage : il est terminé, et archivé.',
      },
      {
        heading: 'Les fausses alertes',
        text: 'Un ping perdu est normal, et un switch en panne fait taire tout ce qui est branché derrière lui. Un équipement n’est donc déclaré en panne qu’après trois contrôles de suite sans réponse, et quand un switch tombe, les équipements derrière lui ne déclenchent qu’une seule alerte. En échange, une panne met environ 90 secondes à être confirmée, et l’inventaire doit dire correctement quel équipement dépend de quel autre. Ce que j’en retiens : une bonne alerte est une alerte confirmée.',
      },
    ],
    en: [
      {
        heading: 'The project',
        text: 'ODM watches more than 600 network devices spread over several buildings. It shows live what answers, what slows down and what is down, places each device on the plan of its floor, keeps the history and alerts the right people.',
      },
      {
        heading: 'First internship',
        text: 'First internship, in June and July 2026: I rebuilt the monitoring tool of the site. A single application, in Next.js with tRPC, Drizzle and SQLite.',
      },
      {
        heading: 'Second internship',
        text: 'Second internship, from November to December 2026: I took the project back and rebuilt the whole infrastructure. A React interface with TanStack, a NestJS API with oRPC and Better Auth, a separate service that sends the pings with fping and BullMQ, PostgreSQL and TimescaleDB for the history, Redis in between. It all installs with one command, with Docker Compose, behind Caddy. The project ended with this internship: it is finished, and archived.',
      },
      {
        heading: 'False alerts',
        text: 'A lost ping is normal, and a switch that fails silences everything plugged in behind it. So a device is only declared down after three checks in a row without an answer, and when a switch fails, the devices behind it raise a single alert. In return, a failure takes about 90 seconds to confirm, and the inventory has to say correctly which device depends on which. What I take from it: a good alert is a confirmed one.',
      },
    ],
  },
}
