/**
 * The curriculum vitae, as data.
 *
 * One sheet of A4 per language, drawn by `features/cv/cv-sheet.tsx` and printed to PDF by
 * `scripts/cv-pdf.ts`. A recruiter gives it a few seconds: every line here is short, and says
 * one thing.
 *
 * Where the facts come from: nothing is new. Dates come from the background in `profile.ts`,
 * project names and stacks from the catalogue, links from `site.ts`. Only the wording is
 * specific to the CV, because a CV is read faster than a page. Changing anything here changes
 * the sheet, and a test then asks for the PDF files to be printed again (`bun run cv:pdf`).
 *
 * The name: the site signs "Tom B.", the CV prints the full name. It is the one document meant
 * to be handed to an employer, and the e-mail address and the LinkedIn URL carry it anyway.
 *
 * The photo: there is none, and the sheet then draws no frame at all. To add one, put the file
 * in `public/cv/` and fill `photo` below (see {@link CvPhoto}). Nothing else has to change.
 *
 * The personal details (city, phone, school, levels) are Tom's own answers, December 2026.
 */
import { path as background } from '#/content/profile'
import { projects } from '#/content/projects'
import { site } from '#/content/site'
import type { Locale, Localized } from '#/lib/locale'

/**
 * The optional portrait. Leave `photo` out of {@link cv} and the sheet has no trace of it.
 *
 * @example
 * // 1. Save a portrait as public/cv/photo.webp (4:5, at least 600 by 750 pixels).
 * // 2. In `cv` below:
 * photo: { src: '/cv/photo.webp', alt: { fr: 'Portrait de Tom Bialecki', en: 'Portrait of Tom Bialecki' } },
 */
export interface CvPhoto {
  /** Public path of the picture, under `public/`. */
  readonly src: string
  readonly alt: Localized
}

/** A link printed on the sheet. The text is the address itself: paper cannot be clicked. */
export interface CvLink {
  readonly text: string
  readonly href: string
}

/** A line of the contact block: a link, or plain text when there is nothing to open. */
export interface CvChannel {
  readonly id: string
  readonly label: Localized
  readonly text: Localized
  readonly href?: string
}

/** A dated line: a job, an internship, a diploma. */
export interface CvEntry {
  readonly id: string
  readonly period: Localized
  readonly title: Localized
  /** A sentence under the title. A diploma whose name says it all has none. */
  readonly text?: Localized
  /** Printed after the text. One per language: a page of the site has two addresses. */
  readonly link?: Localized<CvLink>
}

/** A project of the catalogue, told in two lines. */
export interface CvProject {
  readonly id: string
  /** Proper noun, identical in every language. */
  readonly title: string
  readonly stack: readonly string[]
  readonly text: Localized
  readonly link?: CvLink
}

/** A labelled line of the side column: "Languages", then the list. */
export interface CvFact {
  readonly id: string
  readonly label: Localized
  readonly text: Localized
}

export interface Cv {
  /** Full name: see the note at the top of this file. */
  readonly name: string
  readonly photo?: CvPhoto
  /** What I am, in a few words. */
  readonly role: Localized
  /** What I am looking for, when I am looking: the line a recruiter must not miss. */
  readonly objective?: Localized
  readonly profile: Localized
  readonly contact: readonly CvChannel[]
  /** Most recent first. */
  readonly experience: readonly CvEntry[]
  readonly education: readonly CvEntry[]
  readonly projects: readonly CvProject[]
  readonly skills: readonly CvFact[]
  readonly more: readonly CvFact[]
  /** When the sheet was last revised, printed at its foot. */
  readonly updated: Localized
}

/**
 * Public path of the PDF file of a language, written by `scripts/cv-pdf.ts`. The name is the
 * one the file keeps once downloaded, so it says whose CV it is.
 */
export function cvPdfPath(locale: Locale): string {
  return `/cv/tom-bialecki-cv-${locale}.pdf`
}

/** A URL as it is printed: no scheme, no `www.`, no trailing slash. */
export function printedUrl(url: string): string {
  return url.replace(/^https?:\/\/(?:www\.)?/u, '').replace(/\/$/u, '')
}

function link(url: string): CvLink {
  return { text: printedUrl(url), href: url }
}

/** A contact line that opens an address, printed the same in both languages. */
function channel(id: string, label: Localized, text: string, href: string): CvChannel {
  return { id, label, text: { fr: text, en: text }, href }
}

/** The period of a line of the background, so a date is written in one place only. */
function periodOf(id: string): Localized {
  const entry = background.find((candidate) => candidate.id === id)
  if (entry === undefined) throw new Error(`No background entry named ${id}`)
  return entry.period
}

/** A project of the catalogue: its name, stack and repository are not typed twice. */
function fromCatalogue(slug: string, text: Localized, fallback?: CvLink): CvProject {
  const project = projects.find((candidate) => candidate.slug === slug)
  if (project === undefined) throw new Error(`No project named ${slug}`)
  const shown = project.repository === undefined ? fallback : link(project.repository)
  return {
    id: slug,
    title: project.title,
    stack: project.stack,
    text,
    ...(shown === undefined ? {} : { link: shown }),
  }
}

export const cv: Cv = {
  name: 'Tom Bialecki',

  role: {
    fr: 'Développeur TypeScript, étudiant en BTS SIO option SLAM',
    en: 'TypeScript developer and software student (BTS SIO)',
  },

  profile: {
    fr: 'J’écris du TypeScript depuis sept ans, de Next.js et NestJS à Elysia et Effect, et du Rust ou du C quand le problème le demande. Je suis en dernière année de BTS SIO. À côté, je développe Wyck, un terminal de trading que je commercialiserai à partir de 2027. Je préfère faire peu de choses, mais bien.',
    en: 'I have written TypeScript for seven years, from Next.js and NestJS to Elysia and Effect, and Rust or C when the problem asks for it. I am in the final year of a BTS SIO. On the side, I am building Wyck, a trading terminal I will sell from 2027. I would rather make few things, but well.',
  },

  contact: [
    channel('email', { fr: 'E-mail', en: 'E-mail' }, site.email, `mailto:${site.email}`),
    {
      id: 'phone',
      label: { fr: 'Téléphone', en: 'Phone' },
      // Written for a reader abroad in English: with the country code.
      text: { fr: '06 71 62 31 03', en: '+33 6 71 62 31 03' },
      href: 'tel:+33671623103',
    },
    {
      id: 'city',
      label: { fr: 'Ville', en: 'City' },
      text: { fr: 'Quarouble (Nord), permis B', en: 'Quarouble, France, driving licence' },
    },
    channel(
      'linkedin',
      { fr: 'LinkedIn', en: 'LinkedIn' },
      printedUrl(site.links.linkedin),
      site.links.linkedin,
    ),
    channel(
      'github',
      { fr: 'GitHub', en: 'GitHub' },
      printedUrl(site.links.github),
      site.links.github,
    ),
  ],

  experience: [
    {
      id: 'freelance',
      period: periodOf('freelance'),
      title: { fr: 'Auto-entrepreneur, Wyck', en: 'Self-employed, Wyck' },
      text: {
        fr: 'Conception, développement et commercialisation par abonnement de Wyck, un terminal de trading pour les particuliers et les professionnels.',
        en: 'Design, development and subscription sales of Wyck, a trading terminal for individuals and professionals.',
      },
    },
    {
      id: 'alstom-again',
      period: periodOf('alstom-again'),
      title: {
        fr: 'Second stage de développeur, Alstom',
        en: 'Second developer internship, Alstom',
      },
      text: {
        fr: 'Reprise d’ODM, la supervision de plus de 600 équipements réseau : toute l’infrastructure refaite (NestJS, oRPC, TimescaleDB, Redis, Docker).',
        en: 'Took ODM back, the monitoring of more than 600 network devices, and rebuilt its whole infrastructure (NestJS, oRPC, TimescaleDB, Redis, Docker).',
      },
    },
    {
      id: 'alstom',
      period: periodOf('alstom'),
      title: {
        fr: 'Premier stage de développeur, Alstom',
        en: 'First developer internship, Alstom',
      },
      text: {
        fr: 'Refonte de l’outil de supervision du réseau d’un site industriel (Next.js, tRPC, Drizzle, SQLite), puis assistance technique.',
        en: 'Rebuilt the network monitoring tool of an industrial site (Next.js, tRPC, Drizzle, SQLite), then technical assistance.',
      },
    },
    {
      id: 'nyxo',
      period: periodOf('nyxo'),
      title: { fr: 'Nyxo.js, puis Cordbun, open source', en: 'Nyxo.js, then Cordbun, open source' },
      text: {
        fr: 'Un paquet TypeScript pour écrire des bots Discord, développé pendant plus de deux ans, renommé pour Bun, puis arrêté. C’est là que je me suis formé.',
        en: 'A TypeScript package for writing Discord bots, developed for more than two years, renamed for Bun, then stopped. This is where I learned.',
      },
    },
    {
      id: 'town-hall',
      period: periodOf('town-hall'),
      title: {
        fr: 'Stage en mairie, support informatique',
        en: 'Internship at a town hall, IT support',
      },
      text: {
        fr: 'Maintenance du matériel, administration du réseau, support de premier niveau.',
        en: 'Hardware maintenance, network administration, first-level support.',
      },
    },
  ],

  education: [
    {
      id: 'bts',
      period: { fr: '2025 à 2027', en: '2025 to 2027' },
      title: { fr: 'BTS SIO, option SLAM', en: 'BTS SIO, SLAM track' },
      text: {
        fr: 'Institut Dampierre, Valenciennes. Services informatiques aux organisations, option solutions logicielles et applications métiers. Veille technologique sur la cryptographie post-quantique :',
        en: 'Institut Dampierre, Valenciennes. A French two-year diploma in IT services, on the software development track. Technology watch on post-quantum cryptography:',
      },
      link: { fr: link(`${site.url}/veille`), en: link(`${site.url}/en/veille`) },
    },
    {
      id: 'bac',
      period: { fr: '2025', en: '2025' },
      title: { fr: 'Baccalauréat technologique STI2D', en: 'Technological baccalauréat, STI2D' },
    },
  ],

  projects: [
    fromCatalogue('wyck', {
      fr: 'Visualisation et analyse des marchés financiers. Application en Rust avec GPUI, serveur et site en TypeScript. Dépôt privé.',
      en: 'Visualising and analysing financial markets. App in Rust with GPUI, server and website in TypeScript. Private repository.',
    }),
    fromCatalogue('cvault', {
      fr: 'Magasin clé-valeur chiffré, accessible en TCP : authentification Argon2id, journal et instantanés chiffrés, journal d’audit qui révèle toute altération.',
      en: 'Encrypted key-value store over TCP: Argon2id authentication, encrypted journal and snapshots, tamper-evident audit log.',
    }),
    fromCatalogue('all4sport', {
      fr: 'Projet de BTS réalisé à deux : un site marchand, un parcours de commande par rôle et une API REST pour la logistique.',
      en: 'Diploma project built by two people: an online shop, a role-based order workflow and a REST API for logistics.',
    }),
    fromCatalogue('portfolio', {
      fr: 'Mon site. Statique, bilingue, rendu à la construction, sans traceur, avec une politique de sécurité du contenu stricte.',
      en: 'My website. Static, bilingual, rendered at build time, with no tracker and a strict Content Security Policy.',
    }),
  ],

  skills: [
    {
      id: 'languages',
      label: { fr: 'Langages', en: 'Languages' },
      text: {
        fr: 'TypeScript (sept ans, langage principal), Rust, C, PHP, Python, Dart',
        en: 'TypeScript (seven years, main language), Rust, C, PHP, Python, Dart',
      },
    },
    {
      id: 'frameworks',
      label: { fr: 'Frameworks', en: 'Frameworks' },
      text: {
        fr: 'Next.js, NestJS, Elysia, Effect, React, TanStack Start, Laravel, Flutter, FastAPI',
        en: 'Next.js, NestJS, Elysia, Effect, React, TanStack Start, Laravel, Flutter, FastAPI',
      },
    },
    {
      id: 'data',
      label: { fr: 'Données et API', en: 'Data and APIs' },
      text: {
        fr: 'SQLite, MongoDB, Drizzle, tRPC, REST',
        en: 'SQLite, MongoDB, Drizzle, tRPC, REST',
      },
    },
    {
      id: 'security',
      label: { fr: 'Sécurité', en: 'Security' },
      text: {
        fr: 'Cryptographie appliquée (libsodium, Argon2id), durcissement web (CSP, en-têtes HTTP), veille sur le post-quantique',
        en: 'Applied cryptography (libsodium, Argon2id), web hardening (CSP, HTTP headers), post-quantum watch',
      },
    },
    {
      id: 'tools',
      label: { fr: 'Outils', en: 'Tools' },
      text: {
        fr: 'Bun, Git, GitHub Actions, CMake, Tailwind CSS',
        en: 'Bun, Git, GitHub Actions, CMake, Tailwind CSS',
      },
    },
  ],

  more: [
    {
      id: 'spoken',
      label: { fr: 'Langues', en: 'Spoken languages' },
      text: {
        fr: 'Français (langue maternelle), anglais B2 (compréhension C1)',
        en: 'French (native), English B2 (C1 in comprehension)',
      },
    },
    {
      id: 'interests',
      label: { fr: 'Centres d’intérêt', en: 'Interests' },
      text: {
        fr: 'La musique japonaise, de la city pop des années 80 aux sorties de la semaine.',
        en: 'Japanese music, from eighties city pop to the releases of the week.',
      },
    },
  ],

  updated: { fr: 'Mis à jour en décembre 2026', en: 'Updated in December 2026' },
}

/** Headings of the sheet. Kept with the content: they only load with the CV. */
export const cvHeadings: Localized<{
  readonly experience: string
  readonly education: string
  readonly projects: string
  readonly skills: string
  readonly more: string
}> = {
  fr: {
    experience: 'Expérience',
    education: 'Formation',
    projects: 'Projets',
    skills: 'Compétences',
    more: 'Et aussi',
  },
  en: {
    experience: 'Experience',
    education: 'Education',
    projects: 'Projects',
    skills: 'Skills',
    more: 'Also',
  },
}

/** The words around the sheet: its page and its preview window. They load with the CV too. */
export const cvInterface: Localized<{
  /** Name of the preview window, read by a screen reader when it opens. */
  readonly dialogTitle: string
  readonly download: string
  readonly openPage: string
  readonly close: string
  readonly printHint: string
}> = {
  fr: {
    dialogTitle: 'Aperçu du CV',
    download: 'Télécharger (PDF)',
    openPage: 'Ouvrir la page',
    close: 'Fermer',
    printHint: 'Cette page s’imprime telle quelle, sur une feuille A4.',
  },
  en: {
    dialogTitle: 'CV preview',
    download: 'Download (PDF)',
    openPage: 'Open the page',
    close: 'Close',
    printHint: 'This page prints as it is, on one sheet of A4.',
  },
}
