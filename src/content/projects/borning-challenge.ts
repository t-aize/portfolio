import type { Project } from '../schema'

/**
 * Borning Challenge. The figures (thirteen weeks, teams of six, around 350 expected
 * participants) and the framing ("technical proposal developed as part of an internship
 * application") are quoted from the repository's README. The two sources of data are described
 * in the same README and visible in `backend/src/services`.
 *
 * Confirmed by Tom: it was an application for a developer internship. It was accepted, and he
 * chose another internship, closer to home.
 */
export const borningChallenge: Project = {
  slug: 'borning-challenge',
  title: 'Borning challenge',
  year: 2026,
  status: 'archived',
  stack: ['Dart', 'Flutter', 'Python', 'FastAPI', 'MongoDB'],
  summary: {
    fr: 'Une proposition technique pour le défi sportif interne d’Alstom.',
    en: 'A technical proposal for the internal sports challenge of Alstom.',
  },
  body: {
    fr: [
      {
        heading: 'Le sujet',
        text: 'Le Borning Challenge est une compétition multisport interne à Alstom : treize semaines, des équipes de six, environ 350 participants attendus. On y compte le volume d’activité plutôt que la performance.',
      },
      {
        heading: 'La proposition',
        text: 'Ce dépôt est la proposition technique que j’ai développée pour une candidature de stage de développeur chez Alstom Belgium, à Charleroi. Elle contient les pages d’activités d’une personne et d’une équipe, un tableau de bord et quelques graphiques.',
      },
      {
        heading: 'La suite',
        text: 'La candidature a été retenue. J’ai finalement choisi un autre stage : Charleroi était trop loin de chez moi.',
      },
      {
        heading: 'Le code',
        text: 'L’interface est en Flutter, le serveur est une API FastAPI. MongoDB ne sert qu’en production : en développement, l’API répond avec des données d’exemple écrites dans le code, et on peut l’essayer sans installer de base. En contrepartie, chaque lecture est écrite deux fois, une par source. Le calcul des statistiques, lui, est commun aux deux.',
      },
    ],
    en: [
      {
        heading: 'The brief',
        text: 'The Borning Challenge is an internal multisport competition at Alstom: thirteen weeks, teams of six, around 350 expected participants. It counts activity volume rather than performance.',
      },
      {
        heading: 'The proposal',
        text: 'This repository is the technical proposal I developed for a developer internship application at Alstom Belgium, in Charleroi. It holds the activity pages for a person and for a team, a dashboard and a few charts.',
      },
      {
        heading: 'What came next',
        text: 'The application was accepted. In the end I chose another internship: Charleroi was too far from home.',
      },
      {
        heading: 'The code',
        text: 'The interface is written in Flutter, the server is a FastAPI service. MongoDB is only used in production: in development, the API answers with sample data written in the code, so it can be tried without installing a database. In return, every read is written twice, once per source. The statistics are worked out in one place for both.',
      },
    ],
  },
  repository: 'https://github.com/t-aize/borning-challenge',
}
