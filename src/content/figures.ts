/**
 * The words of the demonstrations (`features/figures`): one small thing to handle per project.
 *
 * Each one shows an idea that is written on the page of its project, with made-up data, and says
 * so. None is a screenshot, and none shows a private product or the network of a real site.
 */
import type { Localized } from '#/lib/locale'

export interface FigureText {
  /** What the drawing is, printed under it. */
  readonly title: string
  /** What to do with it. */
  readonly hint: string
}

export interface FigureCopy {
  readonly disclaimer: string
  readonly wyck: FigureText & {
    readonly stop: string
    /** With the stop under the price paid. `{size}`, `{risk}`, `{stop}` */
    readonly buy: string
    /** With the stop over it. Same values. */
    readonly sell: string
  }
  readonly odm: FigureText & {
    readonly server: string
    readonly cut: string
    readonly restore: string
    readonly calm: string
    /** `{name}`, `{lost}` */
    readonly losing: string
    /** `{name}`, `{count}` */
    readonly down: string
  }
  readonly cvault: FigureText & {
    readonly entries: readonly { readonly before: string; readonly after: string }[]
    readonly sealed: string
    /** `{line}` */
    readonly broken: string
    readonly tamper: string
  }
  readonly portfolio: FigureText & {
    readonly curves: readonly { readonly key: 'jo' | 'ha' | 'kyu'; readonly use: string }[]
  }
  readonly all4sport: FigureText & {
    readonly steps: readonly { readonly name: string; readonly role: string }[]
    readonly next: string
    readonly again: string
  }
  readonly borning: FigureText & {
    /** `{week}`, `{total}` */
    readonly week: string
  }
}

export const figures: Localized<FigureCopy> = {
  fr: {
    disclaimer: 'Dessin interactif, données inventées',
    wyck: {
      title: 'Taille de position',
      hint: 'Déplacez le stop : la taille suit le risque.',
      stop: 'Stop',
      buy: 'Acheter {size}, pour ne pas perdre plus de {risk} si le prix touche {stop}.',
      sell: 'Vendre {size}, pour ne pas perdre plus de {risk} si le prix touche {stop}.',
    },
    odm: {
      title: 'Une panne, une alerte',
      hint: 'Coupez un switch et comptez les alertes.',
      server: 'ODM',
      cut: 'Couper le switch {name}',
      restore: 'Rétablir le switch {name}',
      calm: 'Tout répond.',
      losing: 'Switch {name} : {lost} ping perdu sur 3. On attend avant d’alerter.',
      down: 'Switch {name} en panne. Une seule alerte part : les {count} équipements derrière lui se taisent.',
    },
    cvault: {
      title: 'Un journal qui se défend',
      hint: 'Modifiez une ligne : les empreintes suivantes ne tombent plus juste.',
      entries: [
        { before: 'tom se connecte', after: 'eve se connecte' },
        { before: 'SET facture/12', after: 'SET facture/13' },
        { before: 'GET facture/12', after: 'GET salaire/12' },
        { before: 'DEL brouillon', after: 'DEL journal' },
      ],
      sealed: 'Journal intact.',
      broken: 'Altération détectée à la ligne {line}.',
      tamper: 'Modifier la ligne {line}',
    },
    portfolio: {
      title: 'Trois courbes, un tempo',
      hint: 'Toutes les animations du site suivent l’une des trois.',
      curves: [
        { key: 'jo', use: 'arriver' },
        { key: 'ha', use: 'voyager' },
        { key: 'kyu', use: 'répondre' },
      ],
    },
    all4sport: {
      title: 'Une commande, un rôle par étape',
      hint: 'Faites avancer la commande.',
      steps: [
        { name: 'Transmise', role: 'automatique' },
        { name: 'Validée', role: 'service client' },
        { name: 'En préparation', role: 'opérateur' },
        { name: 'Expédiée', role: 'opérateur' },
        { name: 'Livrée', role: 'livreur' },
      ],
      next: 'Étape suivante',
      again: 'Nouvelle commande',
    },
    borning: {
      title: 'Treize semaines, une équipe de six',
      hint: 'Survolez une semaine.',
      week: 'Semaine {week} : {total} activités',
    },
  },
  en: {
    disclaimer: 'Interactive drawing, made-up data',
    wyck: {
      title: 'Position size',
      hint: 'Move the stop: the size follows the risk.',
      stop: 'Stop',
      buy: 'Buy {size}, so as to lose no more than {risk} if the price touches {stop}.',
      sell: 'Sell {size}, so as to lose no more than {risk} if the price touches {stop}.',
    },
    odm: {
      title: 'One failure, one alert',
      hint: 'Cut a switch and count the alerts.',
      server: 'ODM',
      cut: 'Cut switch {name}',
      restore: 'Restore switch {name}',
      calm: 'Everything answers.',
      losing: 'Switch {name}: {lost} ping lost out of 3. Waiting before any alert.',
      down: 'Switch {name} is down. A single alert goes out: the {count} devices behind it stay quiet.',
    },
    cvault: {
      title: 'A log that defends itself',
      hint: 'Change a line: the fingerprints after it no longer match.',
      entries: [
        { before: 'tom logs in', after: 'eve logs in' },
        { before: 'SET invoice/12', after: 'SET invoice/13' },
        { before: 'GET invoice/12', after: 'GET salary/12' },
        { before: 'DEL draft', after: 'DEL journal' },
      ],
      sealed: 'Log intact.',
      broken: 'Tampering detected at line {line}.',
      tamper: 'Change line {line}',
    },
    portfolio: {
      title: 'Three curves, one tempo',
      hint: 'Every animation of the site follows one of the three.',
      curves: [
        { key: 'jo', use: 'arrive' },
        { key: 'ha', use: 'travel' },
        { key: 'kyu', use: 'answer' },
      ],
    },
    all4sport: {
      title: 'One order, one role per step',
      hint: 'Move the order forward.',
      steps: [
        { name: 'Sent', role: 'automatic' },
        { name: 'Confirmed', role: 'customer service' },
        { name: 'In preparation', role: 'operator' },
        { name: 'Shipped', role: 'operator' },
        { name: 'Delivered', role: 'courier' },
      ],
      next: 'Next step',
      again: 'New order',
    },
    borning: {
      title: 'Thirteen weeks, a team of six',
      hint: 'Point at a week.',
      week: 'Week {week}: {total} activities',
    },
  },
}
