/**
 * English dictionary. Its shape is checked against the French one (`Dictionary`), which is the
 * reference: see `fr.ts` for the conventions and the meaning of each key.
 */
import type { Dictionary } from './fr'

export const en: Dictionary = {
  meta: {
    description:
      'Tom B., developer. I have been writing TypeScript for seven years and I am aiming for software engineering and security. Here are my projects and what I listen to.',
  },

  a11y: {
    skipToContent: 'Skip to content',
    journey: 'Journey',
    footerNavigation: 'Footer',
    externalLink: '(new tab)',
    flipToSideA: 'Flip the record: side A, light theme',
    flipToSideB: 'Flip the record: side B, dark theme',
    skipIntro: 'Skip the introduction',
  },

  nav: {
    home: 'Home',
    cover: 'Cover',
    catalogue: 'Catalogue',
    notes: 'Notes',
    listening: 'Listening',
    contact: 'Contact',
    colophon: 'Colophon',
    veille: 'Tech watch',
    legal: 'Legal notice',
  },

  home: {
    title: 'Tom B., developer',
    statement: 'I build software calmly. Then I learn how to defend it.',
    statementB: 'By day, I write code. At night, I listen to music.',
    lead: 'My name is Tom and I was born in 2007. I am aiming for software engineering and security. This site shows what I make and what I listen to.',
    facts: [
      { label: 'Studies', value: 'BTS SIO in France, software track' },
      { label: 'Language', value: 'TypeScript, for seven years' },
      { label: 'In progress', value: 'WYCK' },
    ],
    catalogueHeading: 'Catalogue',
    catalogueIntro: 'What I am working on, then what I have put away.',
    open: 'Open',
  },

  project: {
    track: 'Track {number} of {total}',
    year: 'Year',
    status: 'Status',
    stack: 'Stack',
    source: 'Code',
    statuses: {
      'in-progress': 'In progress',
      archived: 'Archived',
    },
    viewRepository: 'View the repository on GitHub',
    privateRepository: 'Private repository, no link for now.',
    previous: 'Previous track',
    next: 'Next track',
    trackNavigation: 'Other tracks',
  },

  notes: {
    heading: 'Liner notes',
    nowHeading: 'Right now',
    pathHeading: 'Background',
    veilleHeading: 'Technology watch',
  },

  listening: {
    heading: 'Listening',
    intro:
      'I listen to a lot of Japanese music, from every era. These are the tracks of the moment, drawn as records. They open when you touch them.',
    groups: {
      'on-repeat': 'On repeat',
      returning: 'Always coming back to',
      promo: 'Hidden track',
    },
    kinds: {
      single: 'Single',
      album: 'Album',
    },
    open: {
      vinyl: 'Slide the record out of its sleeve: {title}, {artist}',
      cd: 'Open the case: {title}, {artist}',
    },
    view: 'View on Apple Music',
    credit: 'Artwork: {line}',
    rights:
      'Album artwork belongs to the respective artists and labels. It is shown here for commentary, without any audio, and removed on request.',
  },

  colophon: {
    title: 'Colophon',
    description: 'How this site is made: the tools, the typefaces, the credits.',
    viewSource: 'Read the code on GitHub',
  },

  veille: {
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

  discoveries: {
    flip: 'Turn the record over',
    plays: {
      first: 'First play.',
      count: 'Play no. {count}.',
      today: 'The last one, earlier today.',
      yesterday: 'The last one, yesterday.',
      days: 'The last one, {days} days ago.',
    },
    card: {
      heading: 'Stamp card',
      progress: '{count} of {total}.',
      hint: 'One stamp per record opened.',
      complete: 'Card complete: a hidden track has appeared.',
    },
    etching: 'Scratched near the centre of the disc: {text}',
    bSides: 'B-sides',
  },

  contact: {
    heading: 'Contact',
    body: 'The record is over. The easiest way to find me is GitHub.',
  },

  notFound: {
    title: 'Page not found',
    eyebrow: 'Missing track',
    body: 'This page does not exist, or it has moved.',
    back: 'Back to the home page',
  },
}
