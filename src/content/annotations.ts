/**
 * The notes written in the margins: what there is to say about a word of the cover or of the
 * liner notes, shown when the word is pointed at (`features/annotations`).
 *
 * Nothing here is new. Every fact is already on a project page, in the background or on the
 * CV: a note only brings it next to the word it explains.
 */
import type { Localized } from '#/lib/locale'

export interface Note {
  /** The word as it is written in the text. Its first appearance gets the mark. */
  readonly term: string
  readonly title: string
  readonly text: string
  /** Names of tools, shown as labels under the text. */
  readonly tags?: readonly string[]
  /** How the pencil marks the word. Underlined when left out. */
  readonly mark?: 'underline' | 'circle'
}

const WEB = ['TypeScript', 'React', 'TanStack', 'NestJS', 'Next.js']
const DESKTOP = ['Tauri', 'React', 'Rust']

/** On the sentence of the cover. */
export const statementNotes: Localized<readonly Note[]> = {
  fr: [
    {
      term: 'web',
      title: 'Côté web',
      text: 'ODM, qui surveille plus de 600 équipements réseau, les sites de Wyck, et la page que vous lisez.',
      tags: WEB,
    },
    {
      term: 'bureau',
      title: 'Côté bureau',
      text: 'Wyck, un terminal de trading. La même interface que sur le web, autour d’un petit cœur en Rust.',
      tags: DESKTOP,
      mark: 'circle',
    },
  ],
  en: [
    {
      term: 'web',
      title: 'On the web',
      text: 'ODM, which watches more than 600 network devices, the sites of Wyck, and the page you are reading.',
      tags: WEB,
    },
    {
      term: 'desktop',
      title: 'On the desktop',
      text: 'Wyck, a trading terminal. The same interface as on the web, around a small core in Rust.',
      tags: DESKTOP,
      mark: 'circle',
    },
  ],
}

/** On the liner notes. */
export const aboutNotes: Localized<readonly Note[]> = {
  fr: [
    {
      term: 'Scratch',
      title: 'Scratch',
      text: 'On y programme en emboîtant des blocs de couleur, sans écrire une ligne.',
      mark: 'circle',
    },
    {
      term: 'TypeScript',
      title: 'Sept ans',
      text: 'Je me suis surtout formé sur Nyxo.js, puis Cordbun : un paquet open source pour écrire des bots Discord, pendant plus de deux ans.',
    },
    {
      term: 'Rust',
      title: 'Rust',
      text: 'Les premières versions de Wyck, application et serveur. Aujourd’hui, le cœur de son application de bureau.',
      tags: ['GPUI', 'Axum', 'Tauri'],
    },
    {
      term: 'du C',
      title: 'C',
      text: 'Cvault, un magasin clé-valeur chiffré, pour apprendre le bas niveau et la cryptographie appliquée.',
      tags: ['libsodium', 'CMake'],
    },
    {
      term: 'SLAM',
      title: 'BTS SIO, option SLAM',
      text: 'Services informatiques aux organisations, option solutions logicielles et applications métiers.',
    },
    {
      term: 'Wyck',
      title: 'Avant Wyck',
      text: 'Il y a eu Aurum, un petit terminal qui calculait la taille de mes positions, puis un essai sur le web, qui ramait.',
      mark: 'circle',
    },
    {
      term: 'cybersécurité',
      title: 'En ce moment',
      text: 'Ma veille porte sur la cryptographie post-quantique : ce qui change, et quand.',
    },
    {
      term: 'city pop',
      title: 'City pop',
      text: 'La pop urbaine japonaise de la fin des années 70 et des années 80.',
    },
  ],
  en: [
    {
      term: 'Scratch',
      title: 'Scratch',
      text: 'You program by snapping coloured blocks together, without writing a line.',
      mark: 'circle',
    },
    {
      term: 'TypeScript',
      title: 'Seven years',
      text: 'I learned most of it on Nyxo.js, then Cordbun: an open source package for writing Discord bots, for more than two years.',
    },
    {
      term: 'Rust',
      title: 'Rust',
      text: 'The first versions of Wyck, app and server. Today, the core of its desktop app.',
      tags: ['GPUI', 'Axum', 'Tauri'],
    },
    {
      term: 'C',
      title: 'C',
      text: 'Cvault, an encrypted key-value store, to learn low-level code and applied cryptography.',
      tags: ['libsodium', 'CMake'],
    },
    {
      term: 'SLAM',
      title: 'BTS SIO, SLAM track',
      text: 'A French two-year diploma in IT services, on the software development track.',
    },
    {
      term: 'Wyck',
      title: 'Before Wyck',
      text: 'There was Aurum, a small terminal that worked out the size of my positions, then an attempt on the web, which lagged.',
      mark: 'circle',
    },
    {
      term: 'security',
      title: 'Right now',
      text: 'My technology watch is on post-quantum cryptography: what changes, and when.',
    },
    {
      term: 'city pop',
      title: 'City pop',
      text: 'The urban Japanese pop of the late seventies and the eighties.',
    },
  ],
}
