import type { Project } from '../schema'

/**
 * cvault. Every claim below comes from the repository's own README, including its warnings:
 * a learning project, feature-frozen, never audited. The passage on writing comes from its
 * docs/persistence.md and from `mutate` in src/persist.c.
 */
export const cvault: Project = {
  slug: 'cvault',
  title: 'Cvault',
  year: 2026,
  status: 'archived',
  stack: ['C', 'libsodium', 'CMake'],
  summary: {
    fr: 'Un petit magasin clé-valeur chiffré, écrit en C, accessible en TCP.',
    en: 'A small encrypted key-value store, written in C, reachable over TCP.',
  },
  body: {
    fr: [
      {
        heading: 'Le but',
        text: 'Un « mini Redis » dont le but premier est la sécurité et la protection des données. Je l’ai écrit pour apprendre le C bas niveau, les sockets et la cryptographie appliquée.',
      },
      {
        heading: 'La sécurité',
        text: 'Le serveur authentifie avec Argon2id, chiffre son journal et ses instantanés, tient un journal d’audit qui révèle toute altération et limite les accès par préfixe de clé. La cryptographie repose sur libsodium.',
      },
      {
        heading: 'La difficulté',
        text: 'Une écriture sur le disque peut échouer en route, et la mémoire ne doit pas annoncer ce que le journal n’a pas. Chaque modification est donc préparée sur une copie des données, écrite dans le journal, et seulement ensuite rendue visible. Cela a un prix : toutes les données sont copiées à chaque modification. J’ai fait passer la justesse avant la vitesse, pour de petits volumes.',
      },
      {
        heading: 'Les limites',
        text: 'Ce n’est pas un logiciel de production. Il n’a jamais été audité et ne prétend à rien en matière de sécurité. Ses fonctionnalités sont gelées et le dépôt est archivé.',
      },
    ],
    en: [
      {
        heading: 'The goal',
        text: 'A "mini Redis" whose first goal is security and data protection. I wrote it to learn low-level C, sockets and applied cryptography.',
      },
      {
        heading: 'The security',
        text: 'The server authenticates with Argon2id, encrypts its journal and snapshots, keeps a tamper-evident audit log and restricts access by key prefix. The cryptography relies on libsodium.',
      },
      {
        heading: 'The hard part',
        text: 'A write to disk can fail halfway, and memory must not announce what the journal does not have. So each change is prepared on a copy of the data, written to the journal, and only then made visible. It has a price: all the data is copied for every change. I put correctness before speed, for small volumes.',
      },
      {
        heading: 'The limits',
        text: 'It is not production software. It has never been audited and makes no security claim. Its feature set is frozen and the repository is archived.',
      },
    ],
  },
  repository: 'https://github.com/t-aize/cvault',
}
