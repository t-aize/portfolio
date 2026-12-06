/**
 * The text of the legal notice ("mentions légales"). See `pages/legal.tsx` for what the law
 * asks and what this notice assumes.
 *
 * Like the colophon, it is kept out of the dictionaries so that it only loads with its page.
 * Nothing here may be invented: no postal address, no registration number. The notice signs
 * "Tom B." like the rest of the site; the full name is on the CV, by Tom's choice, so the
 * notice no longer says that the publisher is anonymous, only that his address is not printed.
 */
import type { Localized } from '#/lib/locale'

import type { TextSection } from './colophon'

/** The sections, in the order of the page. */
export const LEGAL_SECTIONS = ['editor', 'contact', 'hosting', 'property', 'privacy'] as const

export type LegalSection = (typeof LEGAL_SECTIONS)[number]

export const legal: Localized<Readonly<Record<LegalSection, TextSection>>> = {
  fr: {
    editor: {
      heading: 'Éditeur',
      paragraphs: [
        'Ce site est le site personnel de Tom B., qui en est aussi le directeur de la publication. Il est édité à titre non professionnel.',
        'Comme le permet l’article 1-1 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique, l’éditeur ne publie pas ici son adresse personnelle. Ses coordonnées sont connues de l’hébergeur, qui les communique à l’autorité judiciaire si elle les demande.',
      ],
    },
    contact: {
      heading: 'Contact',
      paragraphs: ['Pour toute question ou demande de retrait, écrivez-moi par e-mail.'],
    },
    hosting: {
      heading: 'Hébergement',
      paragraphs: ['Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis.'],
    },
    property: {
      heading: 'Propriété intellectuelle',
      paragraphs: [
        'Les textes de ce site appartiennent à leur auteur. Le code source est publié sous licence MIT.',
        'Les pochettes de disques appartiennent à leurs artistes et à leurs labels. Elles sont montrées à titre de commentaire et retirées sur simple demande.',
      ],
    },
    privacy: {
      heading: 'Données personnelles',
      paragraphs: [
        'Le site ne dépose aucun cookie et n’utilise aucun outil de mesure d’audience. Il n’a ni formulaire ni compte.',
        'Votre navigateur retient seulement vos réglages et ce que vous avez déjà ouvert sur le site. Ces informations restent sur votre appareil. L’hébergeur peut conserver des journaux techniques de connexion.',
      ],
    },
  },
  en: {
    editor: {
      heading: 'Publisher',
      paragraphs: [
        'This is the personal site of Tom B., who is also its publication director. It is published on a non-professional basis.',
        'As allowed by article 1-1 of French law no. 2004-575 of 21 June 2004 on confidence in the digital economy, the publisher does not print his home address here. The host knows his details, and gives them to a court that asks for them.',
      ],
    },
    contact: {
      heading: 'Contact',
      paragraphs: ['For any question or removal request, write to me by e-mail.'],
    },
    hosting: {
      heading: 'Hosting',
      paragraphs: ['Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, United States.'],
    },
    property: {
      heading: 'Intellectual property',
      paragraphs: [
        'The texts of this site belong to their author. The source code is published under the MIT licence.',
        'The record covers belong to their artists and labels. They are shown for commentary and removed on request.',
      ],
    },
    privacy: {
      heading: 'Personal data',
      paragraphs: [
        'The site sets no cookie and uses no audience measurement. It has no form and no account.',
        'Your browser only remembers your settings and what you have already opened on the site. This stays on your device. The host may keep technical connection logs.',
      ],
    },
  },
}
