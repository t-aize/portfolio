/**
 * French dictionary: every interface string and every page-level text, in the default locale.
 *
 * This object also defines the `Dictionary` type. The English file must match its shape, so a
 * string added here and forgotten there fails the type check instead of showing up blank.
 *
 * Conventions:
 * - French punctuation uses real no-break spaces before `:` `;` `?` `!` and inside « ».
 * - `{name}` marks a placeholder filled by `lib/interpolate` (a number, or a Japanese gloss).
 * - Longer personal copy (about, now, projects, notes on records) lives in its own content file.
 */
export const fr = {
  meta: {
    /** Default description, used by pages that do not set their own. */
    description:
      'Tom B., développeur. J’écris du TypeScript depuis sept ans et je vise l’ingénierie logicielle et la cybersécurité. Mes projets, leur architecture et leur code.',
  },

  a11y: {
    skipToContent: 'Aller au contenu',
    /** Name of the spine's navigation: the stops of the home page, in order. */
    journey: 'Parcours',
    footerNavigation: 'Pied de page',
    /** Read by screen readers after an outbound link. */
    externalLink: '(nouvel onglet)',
    /** Labels of the theme button: they name the action, not the current state. */
    flipToSideA: 'Retourner le disque : face A, thème clair',
    flipToSideB: 'Retourner le disque : face B, thème sombre',
  },

  nav: {
    home: 'Accueil',
    cover: 'Accueil',
    projects: 'Projets',
    about: 'À propos',
    listening: 'Écoute',
    contact: 'Contact',
    colophon: 'Colophon',
    techWatch: 'Veille',
    cv: 'CV',
    legal: 'Mentions légales',
  },

  home: {
    title: 'Tom B., développeur',
    /** What I do, plainly. The lead under it says what I have built, and where I am going. */
    statement: 'Je développe des logiciels, du web au bureau.',
    lead: 'Un terminal de trading, la supervision de plus de 600 équipements réseau, un magasin clé-valeur chiffré en C. Je vise l’ingénierie logicielle et la cybersécurité.',
    /** Three facts under the lead, each a label and its value: the tools first. */
    facts: [
      { label: 'Langages', value: 'TypeScript depuis sept ans, Rust, C' },
      { label: 'Outils', value: 'React, NestJS, Bun, PostgreSQL, Redis, Docker' },
      { label: 'Études', value: 'BTS SIO, option SLAM' },
    ],
    /** The links of the first screen, for who has twenty seconds. */
    seeProjects: 'Voir les projets',
    seeCv: 'Lire le CV',
    projectsHeading: 'Projets',
    /** Heading of the short list under the catalogue: projects without a page. */
    otherProjects: 'Autres projets',
    projectsIntro: 'Ce sur quoi je travaille, et ce que j’ai terminé.',
    /** Under the record of the cover: the track the arm is on, and what can be done with it. */
    record: {
      playing: 'Sur le disque',
      hint: 'Faites tourner le disque, posez le bras sur un projet, retournez le macaron.',
    },
    /** Link of a project to its page, after its summary. */
    readMore: 'Lire le projet',
  },

  project: {
    /** "02 sur 06", after a link to the list of projects. */
    track: '{number} sur {total}',
    year: 'Année',
    status: 'État',
    stack: 'Technique',
    source: 'Code',
    statuses: {
      'in-progress': 'En cours',
      archived: 'Archivé',
    },
    viewRepository: 'Dépôt GitHub',
    privateRepository: 'Dépôt privé',
    /** Link to the repository, in the list of projects. `{title}` is only heard. */
    code: 'Code',
    codeOf: 'Code de {title} sur GitHub',
    /** Heading of the files to open first. */
    reading: 'À lire dans le code',
    previous: 'Projet précédent',
    next: 'Projet suivant',
    trackNavigation: 'Autres projets',
  },

  about: {
    heading: 'À propos',
    nowHeading: 'En ce moment',
    pathHeading: 'Parcours',
    techWatchHeading: 'Veille technologique',
    listeningHeading: 'Et à côté',
    listeningLink: 'Ce que j’écoute',
  },

  listening: {
    heading: 'Écoute',
    description:
      'La musique que Tom B. écoute en ce moment, à prendre en main : des pochettes à retourner et un disque dont le reflet est calculé.',
    intro:
      'J’écoute beaucoup de musique japonaise, de toutes les époques. Voici les morceaux du moment.',
    groups: {
      'on-repeat': 'En boucle',
      returning: 'J’y reviens toujours',
    },
    /** What a release is. Shown as a fact about the music, next to its year. */
    kinds: {
      single: 'Single',
      album: 'Album',
    },
    /** What can be done with the record on top. Each one works by hand too. */
    handles: {
      flip: 'Retourner',
      band: 'Enlever la bande',
      disc: 'Sortir le disque',
      next: 'Suivant',
    },
    /** The line under the pile: what the thing that was just touched is. */
    about: {
      pile: 'Tout se prend en main : tirez le disque, enlevez la bande de papier, retournez la pochette, ou lancez-la derrière les autres.',
      band: 'Cette bande de papier s’appelle un obi, comme la ceinture du kimono. Au Japon, elle entoure presque tous les disques et donne le titre, la date, le prix. Beaucoup la jettent, et les collectionneurs la cherchent.',
      disc: 'Ce reflet n’est pas une image : il est calculé. Les tours de la piste d’un CD sont espacés de 1,6 millième de millimètre, et chaque couleur y rebondit à son propre angle. Bougez pour déplacer la lumière, et faites tourner le disque.',
      back: 'J’ai dessiné ce dos, mais les titres et les durées sont les vrais. Le code-barres aussi en est un vrai : passez dessus, il se lit lettre par lettre.',
      /** `{word}`: the letters read so far. */
      reading:
        '{word}. Une lettre, c’est neuf traits, noirs et blancs, dont trois larges. Continuez.',
      decoded: '{word}. Il y a un mot par pochette. Les quatre, dans l’ordre, font une phrase.',
    },
    /** What the barcodes say, one word per record: capitals without accents. */
    codes: ['MERCI', 'D AVOIR', 'FOUILLE', 'PARTOUT'],
    /** On a track that is also the record of the list above. */
    alsoHere: 'Aussi dans la pile',
    total: 'Durée',
    view: 'Voir sur Apple Music',
    /** Printed beside the kind and the year of Tom's favourite record. */
    favourite: 'Coup de cœur',
    /** Credit under each record. `{line}` is the copyright line published with the release. */
    credit: 'Pochette : {line}',
    rights:
      'Les pochettes appartiennent à leurs artistes et à leurs labels. Elles sont montrées ici à titre de commentaire, sans aucun son, et retirées sur simple demande.',
  },

  colophon: {
    title: 'Colophon',
    description: 'Comment ce site est fabriqué : les outils, les caractères, les crédits.',
    viewSource: 'Lire le code sur GitHub',
  },

  techWatch: {
    title: 'Cryptographie post-quantique',
    eyebrow: 'Veille technologique, BTS SIO',
    description:
      'Ma veille technologique sur la cryptographie post-quantique : normes du NIST, calendrier de l’ANSSI, déploiement réel et sources datées.',
    /** `{date}` is the date of the last revision, written out. */
    updated: 'Mise à jour le {date}',
    headings: {
      question: 'Problématique',
      method: 'Méthode',
      watchlist: 'Sources suivies',
      standards: 'Les normes',
      timeline: 'Chronologie',
      deadlines: 'Échéances',
      findings: 'Synthèse',
      takeaways: 'Ce que j’en retiens',
      sources: 'Sources',
    },
    /** Accessible name of a reference in the text. */
    sourceReference: 'Source {number}',
    sourcesNote: 'Classées par date de publication. Chaque numéro dans le texte renvoie ici.',
  },

  legal: {
    title: 'Mentions légales',
    description:
      'Mentions légales du site de Tom B. : éditeur, hébergeur, propriété intellectuelle et données personnelles.',
  },

  contact: {
    heading: 'Contact',
    body: 'Écrivez-moi par e-mail, c’est le plus direct. Je suis aussi sur LinkedIn et sur GitHub.',
    /** Button beside the address, and what it says once pressed. */
    copy: 'Copier',
    copied: 'Copié',
    copyLabel: 'Copier l’adresse e-mail',
    /** Names of the rows of the contact list. */
    channels: {
      email: 'E-mail',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      cv: 'CV',
    },
  },

  /**
   * What the frame of the site says about the CV: the title of its page and the link that
   * opens its preview. The CV itself, and the words of its window, are in `content/cv.ts`,
   * which only loads when the CV is shown.
   */
  cv: {
    title: 'CV',
    description:
      'Mon CV sur une page : expérience, formation, projets et compétences. À lire ici ou à télécharger en PDF.',
    /** Visible text of the link that opens the preview, then its full accessible name. */
    preview: 'Prévisualiser',
    previewLabel: 'Prévisualiser le CV',
  },

  notFound: {
    title: 'Page introuvable',
    eyebrow: 'Erreur 404',
    body: 'Cette page n’existe pas, ou elle a changé de place.',
    back: 'Retour à l’accueil',
  },
}

export type Dictionary = typeof fr
