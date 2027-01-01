import type { Diagram, Project } from '../schema'

/**
 * cvault. Every claim below comes from the repository itself, including its warnings: a learning
 * project, feature-frozen, never audited. The passage on writing comes from its
 * docs/persistence.md and from `mutate` in src/persist.c, the choices from docs/network.md,
 * docs/security.md and docs/persistence.md, the numbers from docs/fuzzing.md (local runs of the
 * final code, seeds 21 to 23).
 */
const architecture: Diagram = [
  {
    nodes: [
      {
        name: { fr: 'cvault-cli', en: 'cvault-cli' },
        detail: { fr: 'interactif, ou dans un script', en: 'interactive, or in a script' },
      },
    ],
    links: [
      { label: { fr: 'TCP, une commande par ligne', en: 'TCP, one command per line' }, to: 'down' },
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'Boucle réseau', en: 'Network loop' },
        detail: {
          fr: 'poll, epoll ou WSAPoll, selon le système',
          en: 'poll, epoll or WSAPoll, depending on the system',
        },
      },
    ],
    links: [{ label: { fr: 'une ligne complète', en: 'a complete line' }, to: 'down' }],
  },
  {
    nodes: [
      {
        name: { fr: 'Analyseur', en: 'Parser' },
        detail: {
          fr: 'grammaire stricte, tailles bornées',
          en: 'strict grammar, bounded sizes',
        },
      },
    ],
    links: [{ label: { fr: 'une commande valide', en: 'a valid command' }, to: 'down' }],
  },
  {
    nodes: [
      {
        name: { fr: 'Authentification et droits', en: 'Authentication and rights' },
        detail: {
          fr: 'Argon2id, droits par préfixe de clé',
          en: 'Argon2id, rights per key prefix',
        },
      },
    ],
    links: [
      { label: { fr: 'si c’est permis', en: 'if allowed' }, to: 'down' },
      {
        label: { fr: 'l’intention, puis le résultat', en: 'the intent, then the result' },
        to: 'down',
      },
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'Table de hachage', en: 'Hash table' },
        detail: { fr: 'en mémoire', en: 'in memory' },
      },
      {
        name: { fr: 'Journal d’audit', en: 'Audit log' },
        detail: { fr: 'chiffré, chaîné', en: 'encrypted, chained' },
      },
    ],
    links: [
      { label: { fr: 'écrit avant d’être visible', en: 'written before it shows' }, to: 'down' },
      undefined,
    ],
  },
  {
    nodes: [
      {
        name: { fr: 'Journal et instantanés', en: 'Journal and snapshots' },
        detail: {
          fr: 'sur le disque, XChaCha20-Poly1305',
          en: 'on disk, XChaCha20-Poly1305',
        },
      },
    ],
  },
]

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
        heading: 'Ce que j’ai construit',
        text: 'Un serveur et son client en ligne de commande. Le serveur authentifie avec Argon2id, chiffre son journal et ses instantanés, tient un journal d’audit qui révèle toute altération et limite les accès par préfixe de clé. La table de hachage, l’analyseur et le format des fichiers sont écrits à la main. La cryptographie repose sur libsodium.',
      },
      {
        heading: 'L’architecture',
        text: 'Une commande descend d’une couche à l’autre, et chacune peut la refuser. Tant que la sécurité n’est pas configurée, le serveur ne répond qu’à PING et à QUIT.',
        diagram: architecture,
      },
      {
        heading: 'Les choix',
        points: [
          {
            title: 'Une seule boucle, pas un fil par client',
            text: 'Un seul fil d’exécution possède les données : il n’y a aucun verrou, donc aucune course entre deux clients. En échange, une écriture lente sur le disque fait attendre tout le monde.',
          },
          {
            title: 'Noter l’intention avant d’agir',
            text: 'Chaque accès est écrit dans le journal d’audit avant d’avoir lieu, puis son résultat. Si l’audit ne peut pas être écrit, la modification n’a pas lieu. En échange, chaque requête coûte deux écritures synchronisées.',
          },
          {
            title: 'Chaque enregistrement lié au précédent',
            text: 'Le chiffrement de chacun dépend de son numéro et du précédent : en déplacer, en copier ou en retirer un au milieu se voit. En échange, couper la fin du journal ne se voit pas toujours : il faudrait un compteur gardé ailleurs.',
          },
        ],
      },
      {
        heading: 'La difficulté',
        text: 'Une écriture sur le disque peut échouer en route, et la mémoire ne doit pas annoncer ce que le journal n’a pas. Chaque modification est donc préparée sur une copie des données, écrite dans le journal, et seulement ensuite rendue visible. Cela a un prix : toutes les données sont copiées à chaque modification. J’ai fait passer la justesse avant la vitesse, pour de petits volumes.',
      },
      {
        heading: 'Les vérifications',
        measures: [
          {
            value: '3 millions',
            label: 'd’entrées lues comme par un second analyseur, écrit à part pour comparer',
          },
          { value: '3 millions', label: 'de journaux abîmés, sans un seul faux accepté' },
          { value: '299 921', label: 'requêtes au service complet, sans une réponse fausse' },
          { value: '2', label: 'vrais bugs trouvés en préparant ces essais, et corrigés' },
        ],
        text: 'Ce fuzzing a tourné sur ma machine, sous AddressSanitizer et UBSan. Pour savoir s’il servait à quelque chose, j’ai glissé des défauts exprès dans le code. Certains sont d’abord passés inaperçus, et j’ai corrigé les essais jusqu’à ce qu’ils les trouvent.',
      },
      {
        heading: 'Les limites',
        text: 'Ce n’est pas un logiciel de production. Il n’a jamais été audité et ne prétend à rien en matière de sécurité. La connexion n’est pas chiffrée : il faut rester en local ou passer par un tunnel. Ses fonctionnalités sont gelées et le dépôt est archivé.',
      },
    ],
    en: [
      {
        heading: 'The goal',
        text: 'A "mini Redis" whose first goal is security and data protection. I wrote it to learn low-level C, sockets and applied cryptography.',
      },
      {
        heading: 'What I built',
        text: 'A server and its command-line client. The server authenticates with Argon2id, encrypts its journal and snapshots, keeps a tamper-evident audit log and restricts access by key prefix. The hash table, the parser and the file format are written by hand. The cryptography relies on libsodium.',
      },
      {
        heading: 'The architecture',
        text: 'A command goes down from one layer to the next, and each one can refuse it. Until security is configured, the server only answers PING and QUIT.',
        diagram: architecture,
      },
      {
        heading: 'The choices',
        points: [
          {
            title: 'A single loop, not a thread per client',
            text: 'A single thread owns the data: there is no lock, so no race between two clients. In return, a slow write to disk makes everyone wait.',
          },
          {
            title: 'Write the intent before acting',
            text: 'Every access is written to the audit log before it happens, then its result. If the audit cannot be written, the change does not happen. In return, every request costs two synchronised writes.',
          },
          {
            title: 'Every record tied to the one before',
            text: 'The encryption of each one depends on its number and on the one before: moving, copying or removing one in the middle shows. In return, cutting the end of the journal does not always show: that would need a counter kept elsewhere.',
          },
        ],
      },
      {
        heading: 'The hard part',
        text: 'A write to disk can fail halfway, and memory must not announce what the journal does not have. So each change is prepared on a copy of the data, written to the journal, and only then made visible. It has a price: all the data is copied for every change. I put correctness before speed, for small volumes.',
      },
      {
        heading: 'The checks',
        measures: [
          {
            value: '3 million',
            label: 'inputs read the same way by a second parser, written apart to compare',
          },
          { value: '3 million', label: 'damaged journals, and not one forgery accepted' },
          { value: '299,921', label: 'requests to the whole service, without a wrong answer' },
          { value: '2', label: 'real bugs found while preparing these tests, and fixed' },
        ],
        text: 'This fuzzing ran on my machine, under AddressSanitizer and UBSan. To know whether it was worth anything, I slipped defects into the code on purpose. Some went unnoticed at first, and I corrected the tests until they found them.',
      },
      {
        heading: 'The limits',
        text: 'It is not production software. It has never been audited and makes no security claim. The connection is not encrypted: it has to stay local or go through a tunnel. Its feature set is frozen and the repository is archived.',
      },
    ],
  },
  repository: 'https://github.com/t-aize/cvault',
  reading: [
    {
      path: 'src/persist.c',
      lines: 'L578-L645',
      why: {
        fr: 'Une modification : préparée sur une copie, écrite, puis rendue visible.',
        en: 'A change: prepared on a copy, written, then made visible.',
      },
    },
    {
      path: 'src/persist_codec.c',
      why: {
        fr: 'Le format des enregistrements, chiffrés et liés les uns aux autres.',
        en: 'The format of the records, encrypted and tied to one another.',
      },
    },
    {
      path: 'tests/parser_reference.c',
      why: {
        fr: 'Le second analyseur, qui sert à vérifier le premier.',
        en: 'The second parser, used to check the first.',
      },
    },
    {
      path: 'docs/fuzzing.md',
      why: {
        fr: 'La méthode des essais, leurs résultats, et ce qu’ils ne prouvent pas.',
        en: 'How the tests work, their results, and what they do not prove.',
      },
    },
  ],
}
