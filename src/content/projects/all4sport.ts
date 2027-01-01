import type { Project } from '../schema'

/**
 * ALL4SPORT, a school project. The README states that the company, the call for tenders and
 * all data are fictional, and that the work was done by two students: the copy says both.
 * The passage on the two logins says "I" because Tom wrote that part (config/auth.php and the
 * back-office login, September 2026).
 */
export const all4sport: Project = {
  slug: 'all4sport',
  title: 'All4sport',
  year: 2026,
  status: 'archived',
  stack: ['PHP', 'Laravel 13', 'Inertia', 'React', 'TypeScript'],
  summary: {
    fr: 'Projet de BTS : refondre le système de vente d’une enseigne de sport fictive.',
    en: 'School project: rebuilding the sales system of a fictional sports retailer.',
  },
  body: {
    fr: [
      {
        heading: 'Le sujet',
        text: 'Un site marchand et un module de traitement des commandes, en réponse à un cas d’étude du BTS SIO, option SLAM. L’entreprise, l’appel d’offres et toutes les données sont fictifs.',
      },
      {
        heading: 'Ce qu’il fait',
        text: 'Côté client : un catalogue, un panier fusionné à la connexion, le stock affiché par magasin. Côté équipe : un parcours de commande où chaque étape est saisie par le rôle qui en est responsable, et une API REST pour le lot logistique.',
      },
      {
        heading: 'La difficulté',
        text: 'Le même site sert aux clients et à l’équipe, et un client connecté ne doit jamais être pris pour un employé. J’ai donc séparé les deux connexions, chacune avec sa table de comptes et sa clé de session. Le prix : deux connexions à écrire et à tester, chacune avec sa propre limite de tentatives.',
      },
      {
        heading: 'Le résultat',
        text: 'Réalisé à deux, avec Laravel, Inertia et React. Le projet est terminé et archivé en lecture seule.',
      },
    ],
    en: [
      {
        heading: 'The brief',
        text: 'An online shop and an order-processing module, built for a case study of my software diploma (BTS SIO, SLAM track). The company, the call for tenders and all the data are fictional.',
      },
      {
        heading: 'What it does',
        text: 'For customers: a catalogue, a basket merged at login, stock shown per shop. For staff: an order workflow where each step is entered by the role that owns it, and a REST API for the logistics team.',
      },
      {
        heading: 'The hard part',
        text: 'The same site serves customers and staff, and a logged-in customer must never be taken for an employee. So I separated the two logins, each with its own table of accounts and its own session key. The price: two logins to write and to test, each with its own limit on attempts.',
      },
      {
        heading: 'The result',
        text: 'Built by two people, with Laravel, Inertia and React. The project is finished and archived read-only.',
      },
    ],
  },
  repository: 'https://github.com/t-aize/all4sport',
  reading: [
    {
      path: 'config/auth.php',
      why: {
        fr: 'Les deux connexions, clients et employés, tenues à part.',
        en: 'The two logins, customers and employees, kept apart.',
      },
    },
    {
      path: 'app/Http/Requests/BackOffice/LoginRequest.php',
      why: {
        fr: 'La connexion de l’équipe, avec sa propre limite de tentatives.',
        en: 'The staff login, with its own limit on attempts.',
      },
    },
    {
      path: 'tests/Feature/BackOffice/AuthenticationTest.php',
      why: {
        fr: 'Les tests de cette séparation : un client connecté n’ouvre pas l’espace de l’équipe.',
        en: 'The tests of that separation: a logged-in customer cannot open the staff area.',
      },
    },
  ],
}
