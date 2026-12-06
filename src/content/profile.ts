/**
 * The liner notes: who Tom is, and what he is doing now.
 *
 * Voice: first person, short sentences, no superlatives. The facts come from Tom's own answers
 * (born in 2007, BTS SIO SLAM student, TypeScript for about seven years, Scratch in CM2, serious
 * since 5e, self-employed, building Wyck). Ages are written instead of an age in years so the
 * page does not go stale on his next birthday.
 *
 * Drafted for Tom, then read and approved by him (December 2026).
 */
import type { Localized } from '#/lib/locale'

/** The about text, one string per paragraph. */
export const about: Localized<readonly string[]> = {
  fr: [
    'J’ai commencé avec Scratch, en CM2. J’avais une dizaine d’années et je voulais comprendre pourquoi les choses bougeaient à l’écran.',
    'En cinquième, c’est devenu sérieux, et je n’ai pas arrêté depuis. TypeScript est resté ma langue principale depuis sept ans, de Next.js et NestJS à Elysia et Effect. Quand le problème le demande, j’écris aussi du Rust, du C, et un peu de PHP, de Python et de Dart.',
    'Aujourd’hui je prépare un BTS SIO, option SLAM. À côté, je développe Wyck, un terminal de trading que je commercialiserai à partir de 2027. Ensuite, je vise l’ingénierie logicielle, avec la cybersécurité au cœur du travail.',
    'Je suis quelqu’un de calme et je préfère faire peu de choses, mais bien. J’écoute énormément de musique japonaise, de la city pop des années 80 à ce qui sort cette semaine. Ça se voit un peu ici.',
  ],
  en: [
    'I started with Scratch, in my last year of primary school. I was about ten and I wanted to understand why things moved on the screen.',
    'Two years later it became serious, and I have not stopped since. TypeScript has stayed my main language for seven years, from Next.js and NestJS to Elysia and Effect. When the problem asks for it, I also write Rust, C, and some PHP, Python and Dart.',
    'Today I am studying for a BTS SIO, a French two-year software diploma, on the SLAM track. On the side, I am building Wyck, a trading terminal I will start selling in 2027. Next, I am aiming for software engineering, with security at the centre of the work.',
    'I am a calm person and I would rather make few things, but well. I listen to a lot of Japanese music, from eighties city pop to whatever came out this week. It shows a little here.',
  ],
}

/**
 * The "now" list: a handful of present-tense lines, to be rewritten every few months.
 * `nowUpdated` is shown under the list so a stale page is at least honestly dated.
 */
export const now: Localized<readonly string[]> = {
  fr: [
    'Je construis Wyck.',
    'Je prépare mon BTS SIO, option SLAM.',
    'J’apprends le japonais. Je débute.',
  ],
  en: [
    'I am building Wyck.',
    'I am studying for my BTS SIO, SLAM track.',
    'I am learning Japanese. I am a beginner.',
  ],
}

export const nowUpdated: Localized = {
  fr: 'Mis à jour en décembre 2026.',
  en: 'Updated in December 2026.',
}

/** One line of the background: when, what, and a sentence about it. */
export interface PathEntry {
  readonly id: string
  readonly period: Localized
  readonly title: Localized
  readonly text: Localized
}

/**
 * The background, oldest first: the four experiences listed on the previous version of this
 * site (September 2026), in the same words where they still hold. Periods are written with
 * words, so no dash is needed between two years. Dates checked by Tom (December 2026).
 */
export const path: readonly PathEntry[] = [
  {
    id: 'town-hall',
    period: { fr: '2023', en: '2023' },
    title: { fr: 'Support informatique', en: 'IT support' },
    text: {
      fr: 'Stage en mairie : maintenance du matériel, administration du réseau, support de premier niveau.',
      en: 'Internship at a town hall: hardware maintenance, network administration, first-level support.',
    },
  },
  {
    id: 'nyxo',
    period: { fr: '2023 à 2025', en: '2023 to 2025' },
    title: { fr: 'Nyxo.js, puis Cordbun', en: 'Nyxo.js, then Cordbun' },
    text: {
      fr: 'Un paquet TypeScript open source pour écrire des bots Discord. Je l’ai renommé Cordbun pour le refaire autour de Bun, puis je l’ai arrêté : c’était trop de travail pour un sujet qui ne m’intéressait plus. C’est quand même là que je me suis vraiment formé, pendant plus de deux ans.',
      en: 'An open source TypeScript package for writing Discord bots. I renamed it Cordbun to rebuild it around Bun, then stopped: it was too much work for something I no longer cared about. Still, this is where I really learned, for more than two years.',
    },
  },
  {
    id: 'alstom',
    period: { fr: 'Juin et juillet 2026', en: 'June and July 2026' },
    title: { fr: 'Premier stage, Alstom', en: 'First internship, Alstom' },
    text: {
      fr: 'Refonte de l’outil de supervision du réseau d’un site industriel (ODM), puis assistance technique.',
      en: 'Rebuilt the network monitoring tool of an industrial site (ODM), then technical assistance.',
    },
  },
  {
    id: 'alstom-again',
    period: { fr: 'Novembre et décembre 2026', en: 'November and December 2026' },
    title: { fr: 'Second stage, Alstom', en: 'Second internship, Alstom' },
    text: {
      fr: 'Je reprends ODM et je refais toute son infrastructure : plusieurs services, une base de séries temporelles et une installation en une commande, pour plus de 600 équipements.',
      en: 'I took ODM back and rebuilt its whole infrastructure: several services, a time-series database and a one-command install, for more than 600 devices.',
    },
  },
  {
    id: 'freelance',
    period: { fr: 'À partir de février 2027', en: 'From February 2027' },
    title: { fr: 'Auto-entrepreneur, Wyck', en: 'Self-employed, Wyck' },
    text: {
      fr: 'Je lance Wyck : un logiciel d’analyse des marchés financiers, vendu par abonnement aux particuliers et aux professionnels.',
      en: 'I am launching Wyck: software for analysing financial markets, sold by subscription to individuals and professionals.',
    },
  },
]
