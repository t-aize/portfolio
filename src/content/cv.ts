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
 * TODO(tom): what a recruiter will look for and that I could not know. Add each one where it
 * is marked below, then run `bun run cv:pdf`:
 * - the city you live in, and how far you can travel;
 * - when the work-study contract should start, its rhythm and its length;
 * - the school and the two years of the BTS, and the diploma you had before it;
 * - the year the freelance activity started;
 * - your level in English (a certificate or a CEFR level), and confirm the list of languages;
 * - a phone number, if you want one on paper.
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

/** A dated line: a job, an internship, a diploma. */
export interface CvEntry {
  readonly id: string
  readonly period: Localized
  readonly title: Localized
  readonly text: Localized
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
  /** What I am looking for. The line a recruiter must not miss. */
  readonly objective: Localized
  readonly profile: Localized
  readonly contact: readonly (CvLink & { readonly id: string; readonly label: Localized })[]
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

  // TODO(tom): add the start date, the rhythm and the length of the contract you want.
  objective: {
    fr: 'Je cherche une alternance en ingénierie logicielle ou en cybersécurité.',
    en: 'Looking for a work-study contract in software engineering or security.',
  },

  profile: {
    fr: 'J’écris du TypeScript depuis sept ans, de Next.js et NestJS à Elysia et Effect, et du Rust ou du C quand le problème le demande. Je prépare un BTS SIO. À côté, je travaille comme auto-entrepreneur et je construis Wyck, un terminal de trading natif. Je préfère faire peu de choses, mais bien.',
    en: 'I have been writing TypeScript for seven years, from Next.js and NestJS to Elysia and Effect, and Rust or C when the problem asks for it. I am studying for a BTS SIO. On the side, I work as a self-employed developer and I am building Wyck, a native trading terminal. I would rather make few things, but well.',
  },

  // TODO(tom): a city and a phone number belong here if you want them on paper.
  contact: [
    {
      id: 'email',
      label: { fr: 'E-mail', en: 'E-mail' },
      text: site.email,
      href: `mailto:${site.email}`,
    },
    { id: 'linkedin', label: { fr: 'LinkedIn', en: 'LinkedIn' }, ...link(site.links.linkedin) },
    { id: 'github', label: { fr: 'GitHub', en: 'GitHub' }, ...link(site.links.github) },
    { id: 'site', label: { fr: 'Site', en: 'Website' }, ...link(site.url) },
  ],

  experience: [
    {
      id: 'freelance',
      // TODO(tom): replace "En cours" with "Depuis 20XX" once the starting year is written.
      period: periodOf('freelance'),
      title: {
        fr: 'Développeur indépendant, auto-entrepreneur',
        en: 'Freelance developer, self-employed',
      },
      text: {
        fr: 'Des sites web complets pour des clients. En parallèle, je conçois et je développe Wyck, mon projet principal.',
        en: 'Full websites for clients. Alongside, I design and build Wyck, my main project.',
      },
    },
    {
      id: 'alstom',
      period: periodOf('alstom'),
      title: { fr: 'Stage de développeur, Alstom', en: 'Developer internship, Alstom' },
      text: {
        fr: 'Refonte de l’outil de supervision en temps réel du réseau d’un site industriel (Next.js, tRPC, Drizzle, SQLite), puis assistance technique.',
        en: 'Rebuilt the real-time network monitoring tool of an industrial site (Next.js, tRPC, Drizzle, SQLite), then technical assistance.',
      },
    },
    {
      id: 'nyxo',
      period: periodOf('nyxo'),
      title: { fr: 'Nyxo.js, paquet open source', en: 'Nyxo.js, open source package' },
      text: {
        fr: 'Un paquet TypeScript pour écrire des bots Discord, développé pendant plus de deux ans. Le projet est arrêté. C’est là que je me suis formé.',
        en: 'A TypeScript package for writing Discord bots, developed for more than two years. The project is discontinued. This is where I learned.',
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
      // TODO(tom): name the school and the city, and give the two years ("2025 à 2027").
      period: { fr: 'En cours', en: 'Ongoing' },
      title: { fr: 'BTS SIO, option SLAM', en: 'BTS SIO, SLAM track' },
      text: {
        fr: 'Services informatiques aux organisations, option solutions logicielles et applications métiers. Veille technologique sur la cryptographie post-quantique :',
        en: 'A French two-year diploma in IT services, on the software development track. Technology watch on post-quantum cryptography:',
      },
      link: { fr: link(`${site.url}/veille`), en: link(`${site.url}/en/veille`) },
    },
    // TODO(tom): the diploma you had before the BTS (the baccalauréat, its track and its year).
  ],

  projects: [
    fromCatalogue('wyck', {
      fr: 'Terminal de trading natif pour cTrader. L’application est en Rust avec GPUI, le serveur et le site en TypeScript, dans un seul dépôt. Dépôt privé.',
      en: 'Native trading terminal for cTrader. The app is written in Rust with GPUI, the server and the website in TypeScript, in a single repository. Private repository.',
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
      // TODO(tom): add a level to each one ("anglais B2"), and correct the list if it is wrong.
      text: {
        fr: 'Français, anglais, japonais (débutant)',
        en: 'French, English, Japanese (beginner)',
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
