import type { Project } from '../schema'

/**
 * Borning Challenge. The figures (thirteen weeks, teams of six, around 350 expected
 * participants) and the framing ("technical proposal developed as part of an internship
 * application") are quoted from the repository's README.
 *
 * TODO(tom): confirm the framing. The README's first line also calls it an "internship project";
 * the more modest wording was kept.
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
      'Le Borning Challenge est une compétition multisport interne à Alstom : treize semaines, des équipes de six, environ 350 participants attendus. On y compte le volume d’activité plutôt que la performance.',
      'Ce dépôt est la proposition technique que j’ai développée pour une candidature de stage chez Alstom Belgium, à Charleroi. Elle contient les pages d’activités d’une personne et d’une équipe, un tableau de bord et quelques graphiques.',
      'L’interface est en Flutter. Le serveur est une API FastAPI, avec MongoDB pour les données.',
    ],
    en: [
      'The Borning Challenge is an internal multisport competition at Alstom: thirteen weeks, teams of six, around 350 expected participants. It counts activity volume rather than performance.',
      'This repository is the technical proposal I developed for an internship application at Alstom Belgium, in Charleroi. It holds the activity pages for a person and for a team, a dashboard and a few charts.',
      'The interface is written in Flutter. The server is a FastAPI service, with MongoDB for the data.',
    ],
  },
  repository: 'https://github.com/t-aize/borning-challenge',
}
