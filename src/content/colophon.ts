/**
 * The text of the colophon: tools, typefaces, credits, what the browser remembers.
 *
 * Why it is not in the dictionaries: they are loaded with every page, in both languages, and
 * these paragraphs are only read on one. Kept here, they travel with the colophon alone.
 *
 * `{glyphs}` is a placeholder filled by the page with a number that comes from the code, so
 * the text cannot contradict what the site really ships.
 */
import type { Localized } from '#/lib/locale'

/** A heading and the paragraphs under it. */
export interface TextSection {
  readonly heading: string
  readonly paragraphs: readonly string[]
}

/** The sections, in the order of the page. */
export const COLOPHON_SECTIONS = [
  'making',
  'motion',
  'records',
  'type',
  'japanese',
  'privacy',
  'security',
  'keyboard',
  'source',
] as const

export type ColophonSection = (typeof COLOPHON_SECTIONS)[number]

export const colophon: Localized<Readonly<Record<ColophonSection, TextSection>>> = {
  fr: {
    making: {
      heading: 'La fabrication',
      paragraphs: [
        'TanStack Start, React 19 et son compilateur, Tailwind CSS 4, TypeScript 7, Bun. Le site est statique et hébergé chez Vercel.',
      ],
    },
    motion: {
      heading: 'Les animations',
      paragraphs: [
        'Ce qui arrive et ce qui défile est écrit en CSS, sur un même tempo. Ce qui se prend en main (le disque de l’accueil, les pochettes, les petites notes) utilise Motion. Le fond est dessiné par la carte graphique, avec deux petits shaders WebGL écrits à la main. Il s’arrête quand l’onglet est caché.',
        'Les démos des projets sont dessinées pour ce site, avec des données inventées.',
        'Si votre système demande moins de mouvement, le site ne bouge plus.',
      ],
    },
    records: {
      heading: 'Les disques',
      paragraphs: [
        'La musique et les projets sont dessinés sous forme de disques. C’est seulement un habillage : je n’ai pas ces disques, j’écoute ces morceaux.',
        'Les pochettes sont les visuels officiels, récupérés tels quels via l’API publique iTunes Search. Elles appartiennent à leurs artistes et à leurs labels, sont montrées à titre de commentaire et retirées sur simple demande.',
      ],
    },
    type: {
      heading: 'Les caractères',
      paragraphs: [
        'Newsreader, de Production Type, pour le texte. Geist Mono, de Vercel, pour les numéros. Shippori Mincho, de FONTDASU, pour le japonais. Les trois sont sous licence SIL Open Font License et servis depuis ce site.',
        'Seuls les caractères japonais réellement utilisés sont embarqués : {glyphs} glyphes.',
      ],
    },
    japanese: {
      heading: 'Le japonais',
      paragraphs: [
        'Je débute en japonais. Les quelques mots présents ici sont des titres simples, posés à côté de leur traduction. S’il y a une erreur, dites-le-moi.',
      ],
    },
    privacy: {
      heading: 'Vie privée',
      paragraphs: [
        'Le site n’utilise ni traqueur ni cookie. Votre navigateur retient seulement le thème que vous choisissez et si vous aviez fait défiler la page. Rien n’est envoyé ailleurs.',
      ],
    },
    security: {
      heading: 'Sécurité',
      paragraphs: [
        'Le site est statique : il n’a ni serveur d’application, ni base de données, ni formulaire. Chaque page est servie avec une politique de sécurité du contenu stricte : seuls les scripts de ce site s’exécutent, et ceux qui sont écrits dans la page sont autorisés un par un, par leur empreinte.',
        'Pour signaler un problème, le fichier /.well-known/security.txt indique où écrire.',
      ],
    },
    keyboard: {
      heading: 'Au clavier',
      paragraphs: [
        'Tout se fait au clavier. Dans la liste des projets, les flèches haut et bas, ou J et K, passent de l’un à l’autre. Les mots annotés s’ouvrent quand on y arrive avec Tab et se referment avec Échap. Dans la démo de Wyck, les flèches déplacent le stop.',
      ],
    },
    source: {
      heading: 'Le code',
      paragraphs: ['Le code source est public, sous licence MIT.'],
    },
  },
  en: {
    making: {
      heading: 'How it is built',
      paragraphs: [
        'TanStack Start, React 19 and its compiler, Tailwind CSS 4, TypeScript 7, Bun. The site is static and hosted by Vercel.',
      ],
    },
    motion: {
      heading: 'The animations',
      paragraphs: [
        'What arrives and what scrolls is written in CSS, on one tempo. What you can take in hand (the record of the home page, the covers, the small notes) uses Motion. The background is drawn by the graphics card, with two small WebGL shaders written by hand. It stops when the tab is hidden.',
        'The demos of the projects are drawn for this site, with made-up data.',
        'If your system asks for less motion, the site stops moving.',
      ],
    },
    records: {
      heading: 'The records',
      paragraphs: [
        'The music and the projects are drawn as records. It is only a look: I do not own these records, I listen to these tracks.',
        'The covers are the official artwork, fetched as they are from the public iTunes Search API. They belong to their artists and labels, are shown for commentary and removed on request.',
      ],
    },
    type: {
      heading: 'The typefaces',
      paragraphs: [
        'Newsreader, by Production Type, for text. Geist Mono, by Vercel, for numbers. Shippori Mincho, by FONTDASU, for Japanese. All three are under the SIL Open Font License and served from this site.',
        'Only the Japanese characters actually used are shipped: {glyphs} glyphs.',
      ],
    },
    japanese: {
      heading: 'The Japanese',
      paragraphs: [
        'I am a beginner in Japanese. The few words here are simple titles, set next to their translation. If something is wrong, please tell me.',
      ],
    },
    privacy: {
      heading: 'Privacy',
      paragraphs: [
        'The site uses no tracker and no cookie. Your browser only remembers the theme you choose and whether you had scrolled the page. Nothing is sent anywhere.',
      ],
    },
    security: {
      heading: 'Security',
      paragraphs: [
        'The site is static: it has no application server, no database and no form. Every page is served with a strict content security policy: only the scripts of this site run, and those written in the page are allowed one by one, by their hash.',
        'To report a problem, the file /.well-known/security.txt says where to write.',
      ],
    },
    keyboard: {
      heading: 'With a keyboard',
      paragraphs: [
        'Everything works with a keyboard. In the list of projects, the up and down arrows, or J and K, move from one to the next. Annotated words open when you reach them with Tab and close with Escape. In the Wyck demo, the arrows move the stop.',
      ],
    },
    source: {
      heading: 'The code',
      paragraphs: ['The source code is public, under the MIT licence.'],
    },
  },
}
