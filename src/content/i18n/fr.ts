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
      'Tom B., développeur. J’écris du TypeScript depuis sept ans et je vise l’ingénierie logicielle et la cybersécurité. Ici, mes projets et ce que j’écoute.',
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
    skipIntro: 'Passer l’introduction',
  },

  nav: {
    home: 'Accueil',
    cover: 'Pochette',
    catalogue: 'Catalogue',
    notes: 'Notes',
    listening: 'Écoute',
    contact: 'Contact',
    colophon: 'Colophon',
    veille: 'Veille',
    legal: 'Mentions légales',
  },

  home: {
    title: 'Tom B., développeur',
    /** The sentence on the sleeve. Two short statements: what I do, and where I am going. */
    statement: 'Je construis des logiciels calmement. Puis j’apprends à les défendre.',
    /**
     * The sentence of the other side: shown instead of the first when the record is turned.
     * TODO(tom): drafted for you. Rewrite it in your own words.
     */
    statementB: 'Le jour, j’écris du code. La nuit, j’écoute de la musique.',
    lead: 'Je m’appelle Tom et je suis né en 2007. Je vise l’ingénierie logicielle et la cybersécurité. Ce site montre ce que je fabrique et ce que j’écoute.',
    /** The credits at the bottom of the cover: three facts, each a label and its value. */
    facts: [
      { label: 'Études', value: 'BTS SIO, option SLAM' },
      { label: 'Langage', value: 'TypeScript, depuis sept ans' },
      { label: 'En cours', value: 'WYCK' },
    ],
    catalogueHeading: 'Catalogue',
    catalogueIntro: 'Ce sur quoi je travaille, puis ce que j’ai rangé.',
    /** Word on the tag that follows the pointer over a track. */
    open: 'Ouvrir',
  },

  project: {
    /** "Piste 02 sur 05" */
    track: 'Piste {number} sur {total}',
    year: 'Année',
    status: 'État',
    stack: 'Technique',
    source: 'Code',
    statuses: {
      'in-progress': 'En cours',
      archived: 'Archivé',
    },
    viewRepository: 'Voir le dépôt sur GitHub',
    privateRepository: 'Dépôt privé, sans lien pour l’instant.',
    previous: 'Piste précédente',
    next: 'Piste suivante',
    trackNavigation: 'Autres pistes',
  },

  notes: {
    heading: 'Notes de pochette',
    nowHeading: 'En ce moment',
    pathHeading: 'Parcours',
    veilleHeading: 'Veille technologique',
  },

  listening: {
    heading: 'Écoute',
    intro:
      'J’écoute beaucoup de musique japonaise, de toutes les époques. Voici les morceaux du moment, dessinés comme des disques. Ils s’ouvrent quand on les touche.',
    groups: {
      'on-repeat': 'En boucle',
      returning: 'J’y reviens toujours',
      promo: 'Morceau caché',
    },
    /** What a release is. Shown as a fact about the music, next to its year. */
    kinds: {
      single: 'Single',
      album: 'Album',
    },
    /** Accessible names of the objects: they say what pressing will do. */
    open: {
      vinyl: 'Sortir le disque de sa pochette : {title}, {artist}',
      cd: 'Ouvrir le boîtier : {title}, {artist}',
    },
    view: 'Voir sur Apple Music',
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

  veille: {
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

  /** The things a curious visitor finds: see `features/discoveries`. */
  discoveries: {
    flip: 'Retourner le disque',
    plays: {
      first: 'Première écoute.',
      count: 'Écoute n° {count}.',
      today: 'La dernière, plus tôt aujourd’hui.',
      yesterday: 'La dernière, hier.',
      days: 'La dernière, il y a {days} jours.',
    },
    card: {
      heading: 'Carte à tampons',
      progress: '{count} sur {total}.',
      hint: 'Un tampon par disque ouvert.',
      complete: 'Carte complète : un morceau caché est apparu.',
    },
    /** Read by screen readers in the details of a record. */
    etching: 'Gravé près du centre du disque : {text}',
    bSides: 'Faces B',
  },

  contact: {
    heading: 'Contact',
    body: 'Le disque est fini. Le plus simple pour me trouver, c’est GitHub.',
  },

  notFound: {
    title: 'Page introuvable',
    eyebrow: 'Piste absente',
    body: 'Cette page n’existe pas, ou elle a changé de place.',
    back: 'Retour à l’accueil',
  },
}

export type Dictionary = typeof fr
