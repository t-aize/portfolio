/**
 * English dictionary. Its shape is checked against the French one (`Dictionary`), which is the
 * reference: see `fr.ts` for the conventions and the meaning of each key.
 */
import type { Dictionary } from './fr'

export const en: Dictionary = {
  meta: {
    description:
      'Tom B., developer. I have been writing TypeScript for seven years and I am aiming for software engineering and security. My projects, their architecture and their code.',
  },

  a11y: {
    skipToContent: 'Skip to content',
    journey: 'Journey',
    footerNavigation: 'Footer',
    externalLink: '(new tab)',
    flipToSideA: 'Flip the record: side A, light theme',
    flipToSideB: 'Flip the record: side B, dark theme',
  },

  nav: {
    home: 'Home',
    cover: 'Home',
    projects: 'Projects',
    about: 'About',
    listening: 'Listening',
    contact: 'Contact',
    colophon: 'Colophon',
    techWatch: 'Tech watch',
    cv: 'CV',
    legal: 'Legal notice',
  },

  home: {
    title: 'Tom B., developer',
    statement: 'I build software, from the web to the desktop.',
    lead: 'A trading terminal, the monitoring of more than 600 network devices, an encrypted key-value store in C. I am aiming for software engineering and security.',
    facts: [
      { label: 'Languages', value: 'TypeScript for seven years, Rust, C' },
      { label: 'Tools', value: 'React, NestJS, Bun, PostgreSQL, Redis, Docker' },
      { label: 'Studies', value: 'BTS SIO in France, software track' },
    ],
    seeProjects: 'See the projects',
    seeCv: 'Read the CV',
    projectsHeading: 'Projects',
    otherProjects: 'Other projects',
    projectsIntro: 'What I am working on, and what I have finished.',
    record: {
      playing: 'On the record',
      hint: 'Spin the record, put the arm down on a project, press the label to turn it over.',
    },
    readMore: 'Read the project',
  },

  project: {
    track: '{number} of {total}',
    year: 'Year',
    status: 'Status',
    stack: 'Stack',
    source: 'Code',
    statuses: {
      'in-progress': 'In progress',
      archived: 'Archived',
    },
    viewRepository: 'GitHub repository',
    privateRepository: 'Private repository',
    code: 'Code',
    codeOf: 'Code of {title} on GitHub',
    reading: 'Worth reading in the code',
    previous: 'Previous project',
    next: 'Next project',
    trackNavigation: 'Other projects',
  },

  about: {
    heading: 'About',
    nowHeading: 'Right now',
    pathHeading: 'Background',
    techWatchHeading: 'Technology watch',
    listeningHeading: 'On the side',
    listeningLink: 'What I listen to',
  },

  listening: {
    heading: 'Listening',
    description:
      'The music Tom B. is listening to, to be handled: sleeves to turn over and a disc whose gleam is worked out.',
    intro:
      'I listen to a lot of Japanese music, from every era. These are the tracks of the moment.',
    groups: {
      'on-repeat': 'On repeat',
      returning: 'Always coming back to',
    },
    kinds: {
      single: 'Single',
      album: 'Album',
    },
    handles: {
      flip: 'Turn over',
      band: 'Take the band off',
      disc: 'Take the disc out',
      next: 'Next',
    },
    about: {
      pile: 'Everything can be handled: pull the disc out, take the paper band off, turn the sleeve over, or throw it behind the others.',
      band: 'This band of paper is called an obi, like the sash of a kimono. In Japan it goes around nearly every record, and gives the title, the date, the price. Many people throw it away, and collectors look for it.',
      disc: 'This gleam is not a picture: it is worked out. The turns of the track of a CD are 1.6 thousandths of a millimetre apart, and each colour bounces off them at its own angle. Move to shift the light, and spin the disc.',
      back: 'I drew this back, but the titles and lengths are the real ones. The barcode is a real one too: go over it, and it reads letter by letter.',
      reading:
        '{word}. A letter is nine lines, black and white, and three of them are wide. Go on.',
      decoded: '{word}. There is one word per sleeve. The four of them, in order, make a sentence.',
    },
    codes: ['THANKS', 'FOR', 'LOOKING', 'EVERYWHERE'],
    alsoHere: 'Also in the pile',
    total: 'Length',
    view: 'View on Apple Music',
    /** Printed beside the kind and the year of Tom's favourite record. */
    favourite: 'Favourite',
    credit: 'Artwork: {line}',
    rights:
      'Album artwork belongs to the respective artists and labels. It is shown here for commentary, without any audio, and removed on request.',
  },

  colophon: {
    title: 'Colophon',
    description: 'How this site is made: the tools, the typefaces, the credits.',
    viewSource: 'Read the code on GitHub',
  },

  techWatch: {
    title: 'Post-quantum cryptography',
    eyebrow: 'Technology watch, BTS SIO',
    description:
      'My technology watch on post-quantum cryptography: the NIST standards, the French and European calendars, real deployment and dated sources.',
    updated: 'Updated on {date}',
    headings: {
      question: 'Question',
      method: 'Method',
      watchlist: 'Feeds I follow',
      standards: 'The standards',
      timeline: 'Timeline',
      deadlines: 'Deadlines',
      findings: 'Synthesis',
      takeaways: 'What I take from it',
      sources: 'Sources',
    },
    sourceReference: 'Source {number}',
    sourcesNote: 'In order of publication. Every number in the text points here.',
  },

  legal: {
    title: 'Legal notice',
    description:
      'Legal notice of the site of Tom B.: publisher, host, intellectual property and personal data.',
  },

  contact: {
    heading: 'Contact',
    body: 'E-mail is the most direct way to reach me. I am also on LinkedIn and on GitHub.',
    copy: 'Copy',
    copied: 'Copied',
    copyLabel: 'Copy the e-mail address',
    channels: {
      email: 'E-mail',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      cv: 'CV',
    },
  },

  cv: {
    title: 'CV',
    description:
      'My CV on one page: experience, education, projects and skills. Read it here or download it as a PDF.',
    preview: 'Preview',
    previewLabel: 'Preview the CV',
  },

  notFound: {
    title: 'Page not found',
    eyebrow: 'Error 404',
    body: 'This page does not exist, or it has moved.',
    back: 'Back to the home page',
  },
}
