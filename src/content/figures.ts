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
    /** Written on the dotted line. */
    readonly entry: string
    /** The three numbers of the sum: what may be lost, divided by the distance, is the size. */
    readonly risk: string
    readonly distance: string
    readonly buy: string
    readonly sell: string
  }
  readonly odm: FigureText & {
    /** What the tool does all day, beside its name. */
    readonly asks: string
    /** `{name}` */
    readonly switch: string
    readonly unplug: string
    readonly plug: string
    readonly devices: Readonly<Record<'computer' | 'printer' | 'phone' | 'camera' | 'wifi', string>>
    readonly calm: string
    /** `{name}`, `{lost}` */
    readonly losing: string
    /** `{name}`, `{count}` */
    readonly down: string
    readonly without: string
    readonly with: string
    /** `{count}` */
    readonly alerts: Readonly<{ one: string; many: string }>
    readonly none: string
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
    readonly steps: readonly {
      readonly name: string
      readonly role: string
      /** The role as it is written in `refused`. */
      readonly turn: string
    }[]
    /** The order was put down on the wrong step. `{role}` */
    readonly refused: string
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
      hint: 'Déplacez le stop : la taille se recalcule. Avant, je refaisais ce calcul à chaque position.',
      stop: 'Stop',
      entry: 'entrée',
      risk: 'ce que j’accepte de perdre',
      distance: 'l’écart jusqu’au stop',
      buy: 'la taille à acheter',
      sell: 'la taille à vendre',
    },
    odm: {
      title: 'Une panne, une alerte',
      hint: 'Un switch est la multiprise d’un réseau : les appareils sont branchés dessus. Débranchez-en un.',
      asks: 'demande sans arrêt : « tu réponds ? »',
      switch: 'Switch {name}',
      unplug: 'débrancher',
      plug: 'rebrancher',
      devices: {
        computer: 'ordinateur',
        printer: 'imprimante',
        phone: 'téléphone',
        camera: 'caméra',
        wifi: 'Wi-Fi',
      },
      calm: 'Tout répond. Personne n’est dérangé.',
      losing: 'Le switch {name} ne répond plus : {lost} sur 3. ODM attend d’être sûr.',
      down: 'Le switch {name} est en panne. Les {count} appareils branchés dessus vont bien, on ne peut juste plus les joindre.',
      without: 'Sans ODM',
      with: 'Avec ODM',
      alerts: { one: '{count} alerte', many: '{count} alertes' },
      none: 'rien à signaler',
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
      hint: 'Prenez la commande et posez-la sur l’étape suivante.',
      steps: [
        { name: 'Transmise', role: 'automatique', turn: 'du site' },
        { name: 'Validée', role: 'service client', turn: 'du service client' },
        { name: 'En préparation', role: 'opérateur', turn: 'de l’opérateur' },
        { name: 'Expédiée', role: 'opérateur', turn: 'de l’opérateur' },
        { name: 'Livrée', role: 'livreur', turn: 'du livreur' },
      ],
      refused: 'Pas si vite : c’est au tour {role}.',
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
      hint: 'Move the stop: the size is worked out again. I used to do this sum by hand for every position.',
      stop: 'Stop',
      entry: 'entry',
      risk: 'what I accept to lose',
      distance: 'the distance to the stop',
      buy: 'the size to buy',
      sell: 'the size to sell',
    },
    odm: {
      title: 'One failure, one alert',
      hint: 'A switch is the power strip of a network: devices are plugged into it. Unplug one.',
      asks: 'keeps asking: "do you answer?"',
      switch: 'Switch {name}',
      unplug: 'unplug',
      plug: 'plug back in',
      devices: {
        computer: 'computer',
        printer: 'printer',
        phone: 'phone',
        camera: 'camera',
        wifi: 'Wi-Fi',
      },
      calm: 'Everything answers. Nobody is disturbed.',
      losing: 'Switch {name} stopped answering: {lost} out of 3. ODM waits to be sure.',
      down: 'Switch {name} is down. The {count} devices plugged into it are fine, they just cannot be reached.',
      without: 'Without ODM',
      with: 'With ODM',
      alerts: { one: '{count} alert', many: '{count} alerts' },
      none: 'nothing to report',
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
      hint: 'Take the order and put it down on the next step.',
      steps: [
        { name: 'Sent', role: 'automatic', turn: 'the site' },
        { name: 'Confirmed', role: 'customer service', turn: 'customer service' },
        { name: 'In preparation', role: 'operator', turn: 'the operator' },
        { name: 'Shipped', role: 'operator', turn: 'the operator' },
        { name: 'Delivered', role: 'courier', turn: 'the courier' },
      ],
      refused: 'Not so fast: it is up to {role}.',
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
