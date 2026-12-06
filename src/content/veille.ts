/**
 * The technology watch ("veille technologique"): post-quantum cryptography.
 *
 * Why it is here: a BTS SIO student has to keep a watch on a subject and present it to a jury.
 * The page is laid out the way a jury reads it: the subject and its question, the method, the
 * facts in order, a synthesis, what the student takes from it, and dated sources.
 *
 * The rule of this file: every fact names its sources (`sources` holds ids of the list at the
 * bottom), and every source carries a publisher, a date and a URL. Nothing here comes from
 * memory. When a figure could not be traced back to a dated publication, it was left out: the
 * previous version of this page quoted two adoption figures without a source, and they are gone.
 *
 * The title and the labels of the page are in the dictionaries (`veille`), so the routes can
 * name the page without loading this file: it is only downloaded by the page itself.
 *
 * How to update it: read the feeds of `watchlist`, add the publication to `sources`, add a line
 * to `timeline` or `deadlines`, adjust `findings` if the picture changed, and move `updated`.
 *
 * Updated in December 2026, and read by Tom before his oral. `method` says how he really
 * follows the subject, tools included: the jury asks.
 */
import type { Localized } from '#/lib/locale'

/** A publication the page relies on. */
export interface VeilleSource {
  /** Stable key: facts point at it. */
  readonly id: string
  /** Title as published, in the language of the publication. */
  readonly title: string
  readonly publisher: string
  /** Publication date, as precise as the publisher gives it: `2026-12-03`, or `2022-09`. */
  readonly date: string
  readonly url: string
  /** Why this source is in the list. */
  readonly note: Localized
}

/** A standard, or a standard to come. */
export interface VeilleStandard {
  readonly name: string
  /** Reference of the standard, when it has one. */
  readonly reference?: string
  readonly role: Localized
  readonly text: Localized
  readonly status: Localized
  readonly sources: readonly string[]
}

/** A dated fact, past or expected. */
export interface VeilleEvent {
  /** `2024-08-13`, `2026-03`, or a bare year for a deadline. */
  readonly date: string
  readonly text: Localized
  readonly sources: readonly string[]
}

/** One point of the synthesis. */
export interface VeilleFinding {
  readonly id: string
  readonly heading: Localized
  readonly paragraphs: Localized<readonly string[]>
  readonly sources: readonly string[]
}

/** A figure worth remembering, with where it comes from. */
export interface VeilleFigure {
  readonly value: Localized
  readonly label: Localized
  readonly sources: readonly string[]
}

/** Date of the last revision of the whole page. */
export const updated = '2026-12-06'

/** The question the watch answers ("problématique"). */
export const question: Localized = {
  fr: 'Aucun ordinateur quantique ne sait encore casser RSA. Pourquoi faut-il pourtant changer de cryptographie dès maintenant, et où en est-on fin 2026 ?',
  en: 'No quantum computer can break RSA yet. Why does cryptography still have to change now, and where do things stand at the end of 2026?',
}

export const context: Localized<readonly string[]> = {
  fr: [
    'Presque tout ce qui est chiffré sur Internet repose sur deux problèmes mathématiques : la factorisation (RSA) et les courbes elliptiques (ECDH, ECDSA). Un ordinateur quantique assez grand saurait résoudre les deux. Cette machine n’existe pas encore.',
    'Le risque existe déjà, pour une raison simple : on peut enregistrer aujourd’hui un échange chiffré et attendre de pouvoir le déchiffrer plus tard. En anglais, on dit « harvest now, decrypt later ». Une donnée qui doit rester secrète dix ans est donc déjà concernée.',
    'J’ai choisi ce sujet parce que je vise la cybersécurité, et parce qu’il touche mon travail de développeur : les bibliothèques TLS, les certificats et les signatures que j’utilise sont en train de changer.',
  ],
  en: [
    'Almost everything encrypted on the Internet rests on two mathematical problems: factoring (RSA) and elliptic curves (ECDH, ECDSA). A large enough quantum computer could solve both. That machine does not exist yet.',
    'The risk already exists, for a simple reason: an encrypted exchange can be recorded today and decrypted later, once it becomes possible. This is called "harvest now, decrypt later". Data that must stay secret for ten years is therefore already concerned.',
    'I chose this subject because I am aiming for security work, and because it touches my work as a developer: the TLS libraries, certificates and signatures I use are changing.',
  ],
}

export const method: Localized<readonly string[]> = {
  fr: [
    'Je pars des sources primaires : les organismes qui écrivent les normes, les agences qui fixent les calendriers et les opérateurs qui publient des mesures. La presse spécialisée me sert à repérer une nouveauté, pas à l’établir.',
    'Chaque fait de cette page renvoie à une source datée, listée en bas. Quand deux sources se contredisent, je garde la plus proche de l’origine.',
    'Je relis ces sources à chaque annonce importante, puis je mets la page à jour et je change la date en haut.',
    'Pour être prévenu, je suis sur X et sur LinkedIn les comptes des chercheurs, des organismes et des entreprises du sujet, avec les notifications activées. Je me sers aussi de l’IA pour résumer un long document ou retrouver une source, mais je vérifie toujours dans la source elle-même.',
  ],
  en: [
    'I start from primary sources: the bodies that write the standards, the agencies that set the calendars and the operators that publish measurements. The trade press helps me notice something new, not establish it.',
    'Every fact on this page points to a dated source, listed at the bottom. When two sources disagree, I keep the one closest to the origin.',
    'I read these sources again after each important announcement, then I update the page and change the date at the top.',
    'To hear about news, I follow the researchers, bodies and companies of the field on X and LinkedIn, with notifications on. I also use AI to summarise a long document or find a source again, but I always check in the source itself.',
  ],
}

/** The feeds the watch follows, and what each one is for. */
export const watchlist: readonly {
  readonly name: string
  readonly url: string
  readonly role: Localized
}[] = [
  {
    name: 'NIST CSRC',
    url: 'https://csrc.nist.gov/projects/post-quantum-cryptography',
    role: { fr: 'Les normes et leurs brouillons.', en: 'The standards and their drafts.' },
  },
  {
    name: 'ANSSI',
    url: 'https://cyber.gouv.fr/enjeux-technologiques/cryptographie-post-quantique/',
    role: {
      fr: 'Les avis et le calendrier français.',
      en: 'The French opinions and calendar.',
    },
  },
  {
    name: 'Commission européenne',
    url: 'https://digital-strategy.ec.europa.eu/en/policies/post-quantum-cryptography',
    role: { fr: 'Le calendrier européen.', en: 'The European calendar.' },
  },
  {
    name: 'Cloudflare Blog, Cloudflare Radar',
    url: 'https://radar.cloudflare.com/post-quantum',
    role: {
      fr: 'Des mesures de déploiement sur du trafic réel.',
      en: 'Deployment measured on real traffic.',
    },
  },
  {
    name: 'Physics World, Le Monde Informatique, Help Net Security',
    url: 'https://physicsworld.com/',
    role: {
      fr: 'La presse, pour repérer les annonces.',
      en: 'The press, to notice announcements.',
    },
  },
]

export const standards: readonly VeilleStandard[] = [
  {
    name: 'ML-KEM',
    reference: 'FIPS 203',
    role: { fr: 'Échange de clé', en: 'Key exchange' },
    text: {
      fr: 'Remplace l’échange Diffie-Hellman. Il est fondé sur les réseaux euclidiens. C’est lui que les navigateurs utilisent déjà, associé à X25519.',
      en: 'Replaces the Diffie-Hellman exchange. It is built on lattices. This is the one browsers already use, combined with X25519.',
    },
    status: { fr: 'Norme finale, 13 août 2024', en: 'Final standard, 13 August 2024' },
    sources: ['nist-fips'],
  },
  {
    name: 'ML-DSA',
    reference: 'FIPS 204',
    role: { fr: 'Signature', en: 'Signature' },
    text: {
      fr: 'La signature principale, elle aussi fondée sur les réseaux euclidiens.',
      en: 'The main signature scheme, also built on lattices.',
    },
    status: { fr: 'Norme finale, 13 août 2024', en: 'Final standard, 13 August 2024' },
    sources: ['nist-fips'],
  },
  {
    name: 'SLH-DSA',
    reference: 'FIPS 205',
    role: { fr: 'Signature', en: 'Signature' },
    text: {
      fr: 'Une signature fondée sur des fonctions de hachage, donc sur une autre approche mathématique. Elle sert de secours si ML-DSA se révélait fragile.',
      en: 'A signature built on hash functions, so on a different mathematical approach. It is the backup in case ML-DSA proves weak.',
    },
    status: { fr: 'Norme finale, 13 août 2024', en: 'Final standard, 13 August 2024' },
    sources: ['nist-fips'],
  },
  {
    name: 'HQC',
    role: { fr: 'Échange de clé', en: 'Key exchange' },
    text: {
      fr: 'Le secours de ML-KEM, fondé sur les codes correcteurs d’erreurs. Il est plus lourd que ML-KEM.',
      en: 'The backup for ML-KEM, built on error-correcting codes. It is heavier than ML-KEM.',
    },
    status: {
      fr: 'Choisi le 11 mars 2025, norme finale attendue en 2027',
      en: 'Selected on 11 March 2025, final standard expected in 2027',
    },
    sources: ['nist-hqc'],
  },
  {
    name: 'FN-DSA',
    reference: 'FIPS 206',
    role: { fr: 'Signature', en: 'Signature' },
    text: {
      fr: 'Issu de l’algorithme Falcon, retenu en 2022. Sa norme est annoncée depuis 2024.',
      en: 'Derived from the Falcon algorithm, selected in 2022. Its standard has been announced since 2024.',
    },
    status: {
      fr: 'Toujours en cours de normalisation fin 2026',
      en: 'Still being standardised at the end of 2026',
    },
    sources: ['nist-fips', 'nist-pqc'],
  },
]

/** What happened, oldest first. */
export const timeline: readonly VeilleEvent[] = [
  {
    date: '2016',
    text: {
      fr: 'Le NIST, l’institut américain des normes, lance un concours international pour choisir des algorithmes résistants à l’ordinateur quantique.',
      en: 'NIST, the US standards institute, opens an international competition to choose algorithms that resist a quantum computer.',
    },
    sources: ['nist-pqc'],
  },
  {
    date: '2022',
    text: {
      fr: 'Les premiers algorithmes sont retenus, dont Kyber, Dilithium et Falcon. La NSA publie CNSA 2.0, son calendrier pour les systèmes de sécurité nationale américains, avec 2035 pour horizon.',
      en: 'The first algorithms are selected, among them Kyber, Dilithium and Falcon. The NSA publishes CNSA 2.0, its calendar for US national security systems, with 2035 as the horizon.',
    },
    sources: ['nist-pqc', 'nsa-cnsa'],
  },
  {
    date: '2024-08-13',
    text: {
      fr: 'Le NIST publie les trois premières normes : FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) et FIPS 205 (SLH-DSA).',
      en: 'NIST publishes the first three standards: FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA).',
    },
    sources: ['nist-fips'],
  },
  {
    date: '2025-03-11',
    text: {
      fr: 'Le NIST choisit HQC comme cinquième algorithme, en secours de ML-KEM.',
      en: 'NIST selects HQC as a fifth algorithm, as a backup for ML-KEM.',
    },
    sources: ['nist-hqc'],
  },
  {
    date: '2025-04-08',
    text: {
      fr: 'OpenSSL 3.5 intègre ML-KEM, ML-DSA et SLH-DSA, et propose par défaut l’échange hybride X25519MLKEM768.',
      en: 'OpenSSL 3.5 ships ML-KEM, ML-DSA and SLH-DSA, and offers the hybrid X25519MLKEM768 exchange by default.',
    },
    sources: ['openssl'],
  },
  {
    date: '2025-06-23',
    text: {
      fr: 'L’Union européenne publie sa feuille de route coordonnée pour la transition.',
      en: 'The European Union publishes its coordinated roadmap for the transition.',
    },
    sources: ['eu'],
  },
  {
    date: '2026-03',
    text: {
      fr: 'Google et la start-up Oratomic publient le même jour deux estimations très à la baisse de la machine nécessaire pour casser les courbes elliptiques.',
      en: 'Google and the start-up Oratomic publish, on the same day, two much lower estimates of the machine needed to break elliptic curves.',
    },
    sources: ['physicsworld', 'helpnet'],
  },
  {
    date: '2026-06-22',
    text: {
      fr: 'Un décret présidentiel américain (Executive Order 14412) demande aux agences fédérales et à leurs fournisseurs de migrer leurs systèmes les plus importants d’ici 2030 ou 2031.',
      en: 'A US executive order (EO 14412) directs federal agencies and their contractors to migrate their high-value systems by 2030 or 2031.',
    },
    sources: ['foley'],
  },
  {
    date: '2026-07-28',
    text: {
      fr: 'Des chercheurs d’Anthropic, aidés d’un modèle d’IA, publient une attaque contre HAWK, une signature post-quantique alors candidate au NIST.',
      en: 'Researchers at Anthropic, helped by an AI model, publish an attack on HAWK, a post-quantum signature that was then a candidate at NIST.',
    },
    sources: ['anthropic-hawk'],
  },
  {
    date: '2026-09-29',
    text: {
      fr: 'Cloudflare mesure qu’environ 70 % du trafic des navigateurs utilise l’échange hybride, contre 15 % environ des serveurs d’origine.',
      en: 'Cloudflare measures that about 70% of browser traffic uses the hybrid exchange, against about 15% of origin servers.',
    },
    sources: ['cloudflare-visibility'],
  },
  {
    date: '2026-11-30',
    text: {
      fr: 'Anthropic publie quatre articles théoriques sur les réseaux euclidiens, dont un algorithme quantique. Un groupe de cryptographes, le CIRG, conclut le jour même que les normes du NIST ne sont pas compromises.',
      en: 'Anthropic publishes four theoretical papers on lattices, one of them a quantum algorithm. A group of cryptographers, CIRG, concludes the same day that the NIST standards are not compromised.',
    },
    sources: ['datacamp'],
  },
  {
    date: '2026-12-02',
    text: {
      fr: 'La Maison-Blanche (ONCD), la NSA et la CISA déclarent que ces avancées ne sont pas une menace immédiate et généralisée, et demandent d’accélérer la migration.',
      en: 'The White House (ONCD), the NSA and CISA state that these advances are not an immediate and widespread threat, and ask for the migration to be accelerated.',
    },
    sources: ['foley'],
  },
  {
    date: '2026-12-03',
    text: {
      fr: 'Cloudflare avance de 2029 à 2027 la date à laquelle tous ses produits doivent être post-quantiques.',
      en: 'Cloudflare moves from 2029 to 2027 the date by which all its products must be post-quantum.',
    },
    sources: ['cloudflare-2027'],
  },
  {
    date: '2026-12-04',
    text: {
      fr: 'L’ANSSI publie son avis : pas de menace opérationnelle immédiate, et un calendrier maintenu.',
      en: 'ANSSI, the French cybersecurity agency, publishes its opinion: no immediate operational threat, and an unchanged calendar.',
    },
    sources: ['anssi-avis', 'lmi'],
  },
]

/** What is expected, soonest first. */
export const deadlines: readonly VeilleEvent[] = [
  {
    date: '2026',
    text: {
      fr: 'Union européenne : chaque État membre doit avoir commencé sa transition avant la fin de l’année.',
      en: 'European Union: every member state should have started its transition by the end of the year.',
    },
    sources: ['eu'],
  },
  {
    date: '2027',
    text: {
      fr: 'ANSSI : la menace quantique entre dans les exigences de qualification des produits les plus critiques. Cloudflare : tous les produits post-quantiques avant la fin de l’année. NIST : norme finale de HQC attendue.',
      en: 'ANSSI: the quantum threat enters the qualification requirements of the most critical products. Cloudflare: every product post-quantum by the end of the year. NIST: final HQC standard expected.',
    },
    sources: ['lmi', 'cloudflare-2027', 'nist-hqc'],
  },
  {
    date: '2028',
    text: {
      fr: 'ANSSI : la même exigence s’étend aux autres produits concernés.',
      en: 'ANSSI: the same requirement extends to the other products concerned.',
    },
    sources: ['lmi'],
  },
  {
    date: '2029',
    text: {
      fr: 'Google : échéance interne pour sa propre migration.',
      en: 'Google: internal deadline for its own migration.',
    },
    sources: ['physicsworld'],
  },
  {
    date: '2030',
    text: {
      fr: 'ANSSI : les systèmes sensibles doivent avoir migré, et il ne sera plus raisonnable d’acheter un produit sans cryptographie post-quantique. Union européenne : infrastructures critiques protégées avant la fin de l’année.',
      en: 'ANSSI: sensitive systems should have migrated, and buying a product without post-quantum cryptography will no longer be reasonable. European Union: critical infrastructures protected by the end of the year.',
    },
    sources: ['lmi', 'anssi-faq', 'eu'],
  },
]

export const figures: readonly VeilleFigure[] = [
  {
    value: { fr: '73 %', en: '73%' },
    label: {
      fr: 'des connexions humaines vers Cloudflare chiffrées en post-quantique, décembre 2026',
      en: 'of human connections to Cloudflare encrypted with post-quantum cryptography, December 2026',
    },
    sources: ['cloudflare-2027'],
  },
  {
    value: { fr: '15 %', en: '15%' },
    label: {
      fr: 'environ des serveurs d’origine derrière Cloudflare font de même, septembre 2026',
      en: 'or so of the origin servers behind Cloudflare do the same, September 2026',
    },
    sources: ['cloudflare-visibility'],
  },
  {
    value: { fr: '500 000', en: '500,000' },
    label: {
      fr: 'qubits pour casser une courbe elliptique de 256 bits en 18 minutes environ, estimation de Google, mars 2026. Sa puce actuelle en compte 105.',
      en: 'qubits to break a 256-bit elliptic curve in about 18 minutes, Google estimate, March 2026. Its current chip has 105.',
    },
    sources: ['physicsworld'],
  },
]

/** The synthesis: what the facts add up to at the end of 2026. */
export const findings: readonly VeilleFinding[] = [
  {
    id: 'deployment',
    heading: {
      fr: 'Le chiffrement a basculé côté navigateur, pas encore côté serveur',
      en: 'Encryption has switched on the browser side, not yet on the server side',
    },
    paragraphs: {
      fr: [
        'En décembre 2026, 73 % des connexions humaines vers Cloudflare utilisent un échange de clé post-quantique. Il est toujours hybride : X25519 et ML-KEM ensemble. Le navigateur le fait seul, sans réglage.',
        'Le reste du trajet suit mal. En septembre, seuls 15 % environ des serveurs d’origine acceptaient cet échange. L’authentification commence à peine : Cloudflare prévoit ses premiers certificats post-quantiques pour début 2027.',
      ],
      en: [
        'In December 2026, 73% of human connections to Cloudflare use a post-quantum key exchange. It is always hybrid: X25519 and ML-KEM together. The browser does it alone, with nothing to configure.',
        'The rest of the path lags behind. In September, only about 15% of origin servers accepted this exchange. Authentication has barely started: Cloudflare plans its first post-quantum certificates for early 2027.',
      ],
    },
    sources: ['cloudflare-2027', 'cloudflare-visibility'],
  },
  {
    id: 'hardware',
    heading: {
      fr: 'Sur le papier, la machine se rapproche',
      en: 'On paper, the machine is getting closer',
    },
    paragraphs: {
      fr: [
        'Les estimations baissent vite. En mars 2026, Google a estimé qu’une machine de 500 000 qubits supraconducteurs casserait une courbe elliptique de 256 bits en 18 minutes environ. Le même jour, Oratomic a publié une estimation à 26 000 qubits et dix jours de calcul, avec une autre technologie.',
        'Il faut garder les proportions. La puce actuelle de Google compte 105 qubits, et l’estimation d’Oratomic n’a pas été relue par des pairs. Google s’est tout de même fixé 2029 pour finir sa propre migration.',
      ],
      en: [
        'The estimates are falling fast. In March 2026, Google estimated that a machine of 500,000 superconducting qubits would break a 256-bit elliptic curve in about 18 minutes. On the same day, Oratomic published an estimate of 26,000 qubits and ten days of computation, with another technology.',
        'This needs perspective. The current Google chip has 105 qubits, and the Oratomic estimate has not been peer-reviewed. Google has still set itself 2029 to finish its own migration.',
      ],
    },
    sources: ['physicsworld', 'helpnet'],
  },
  {
    id: 'ai',
    heading: {
      fr: 'L’IA est entrée dans la cryptanalyse',
      en: 'AI has entered cryptanalysis',
    },
    paragraphs: {
      fr: [
        'C’est la nouveauté de 2026. En juillet, des chercheurs d’Anthropic ont trouvé avec un modèle d’IA une attaque contre HAWK, une signature candidate : il faut à peu près doubler la taille de ses clés pour retrouver le même niveau de sécurité. Fin novembre, la même entreprise a publié quatre articles sur les réseaux euclidiens, la famille mathématique de ML-KEM et de ML-DSA.',
        'Aucune norme publiée n’est cassée. Le CIRG, un groupe de 21 cryptographes, a conclu que l’attaque restait très loin de menacer les normes du NIST. Les agences américaines et l’ANSSI disent la même chose : pas de menace immédiate, et une raison de plus de ne pas dépendre d’une seule famille d’algorithmes.',
      ],
      en: [
        'This is what is new in 2026. In July, researchers at Anthropic used an AI model to find an attack on HAWK, a candidate signature: its keys must roughly double in size to reach the same security level. At the end of November, the same company published four papers on lattices, the mathematical family of ML-KEM and ML-DSA.',
        'No published standard is broken. CIRG, a group of 21 cryptographers, concluded that the attack falls far short of threatening the NIST standards. The US agencies and ANSSI say the same thing: no immediate threat, and one more reason not to depend on a single family of algorithms.',
      ],
    },
    sources: ['anthropic-hawk', 'datacamp', 'foley', 'lmi'],
  },
  {
    id: 'calendars',
    heading: {
      fr: 'Les calendriers se resserrent',
      en: 'The calendars are tightening',
    },
    paragraphs: {
      fr: [
        'En France, l’ANSSI maintient son cap : qualification des produits les plus critiques dès 2027, des autres en 2028, et migration des systèmes sensibles avant fin 2030. Elle insiste sur l’hybridation : on ajoute l’algorithme post-quantique à l’algorithme classique, on ne remplace pas l’un par l’autre.',
        'L’Union européenne demande à chaque État membre d’avoir commencé avant fin 2026, donc maintenant. Cloudflare a avancé son objectif de deux ans.',
      ],
      en: [
        'In France, ANSSI holds its course: qualification of the most critical products from 2027, of the others in 2028, and migration of sensitive systems by the end of 2030. It insists on hybridisation: the post-quantum algorithm is added to the classical one, it does not replace it.',
        'The European Union asks every member state to have started by the end of 2026, which means now. Cloudflare has brought its target forward by two years.',
      ],
    },
    sources: ['lmi', 'anssi-avis', 'anssi-faq', 'eu', 'cloudflare-2027'],
  },
]

/** The answer to the question, in a few lines. */
export const conclusion: Localized = {
  fr: 'Fin 2026, le chiffrement des échanges est en bonne voie, surtout grâce aux navigateurs. Il reste les serveurs, l’authentification et l’inventaire, et les premières échéances tombent en 2027.',
  en: 'At the end of 2026, the encryption of exchanges is well under way, mostly thanks to browsers. Servers, authentication and inventories remain, and the first deadlines fall in 2027.',
}

/** What a developer can do with all this. */
export const takeaways: readonly {
  readonly heading: Localized
  readonly text: Localized
  readonly sources: readonly string[]
}[] = [
  {
    heading: { fr: 'Tenir ses dépendances à jour', en: 'Keep dependencies up to date' },
    text: {
      fr: 'OpenSSL 3.5 propose l’échange hybride par défaut depuis avril 2025. Un serveur à jour l’obtient sans changer une ligne de code.',
      en: 'OpenSSL 3.5 has offered the hybrid exchange by default since April 2025. An up-to-date server gets it without changing a line of code.',
    },
    sources: ['openssl'],
  },
  {
    heading: { fr: 'Ne pas écrire un algorithme en dur', en: 'Never hard-code an algorithm' },
    text: {
      fr: 'Si le choix de l’algorithme est un paramètre, on peut le changer le jour où il le faut. L’ANSSI appelle cela la crypto-agilité.',
      en: 'If the choice of algorithm is a setting, it can be changed the day it has to be. ANSSI calls this crypto-agility.',
    },
    sources: ['lmi'],
  },
  {
    heading: { fr: 'Savoir où est la cryptographie', en: 'Know where the cryptography is' },
    text: {
      fr: 'Avant de migrer, il faut un inventaire : certificats, VPN, signatures, authentification. C’est une des recommandations de l’ANSSI.',
      en: 'Before migrating, an inventory is needed: certificates, VPNs, signatures, authentication. It is one of the ANSSI recommendations.',
    },
    sources: ['lmi'],
  },
  {
    heading: { fr: 'Garder l’hybride', en: 'Keep it hybrid' },
    text: {
      fr: 'Les algorithmes post-quantiques sont récents, et 2026 a montré qu’on leur cherche encore des faiblesses. Les associer à un algorithme classique protège dans les deux cas.',
      en: 'Post-quantum algorithms are recent, and 2026 showed that people are still looking for their weaknesses. Combining them with a classical algorithm protects in both cases.',
    },
    sources: ['anssi-faq', 'anthropic-hawk'],
  },
]

/** The publications behind the page, by date. Their order gives them their number. */
export const sources: readonly VeilleSource[] = [
  {
    id: 'nsa-cnsa',
    title:
      'NSA Releases Future Quantum-Resistant (QR) Algorithm Requirements for National Security Systems',
    publisher: 'NSA',
    date: '2022-09',
    url: 'https://www.nsa.gov/Press-Room/News-Highlights/Article/Article/3148990/',
    note: {
      fr: 'Le calendrier CNSA 2.0 des systèmes de sécurité nationale américains.',
      en: 'The CNSA 2.0 calendar for US national security systems.',
    },
  },
  {
    id: 'nist-fips',
    title: 'NIST Releases First 3 Finalized Post-Quantum Encryption Standards',
    publisher: 'NIST',
    date: '2024-08-13',
    url: 'https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards',
    note: {
      fr: 'L’annonce des normes FIPS 203, 204 et 205.',
      en: 'The announcement of FIPS 203, 204 and 205.',
    },
  },
  {
    id: 'nist-hqc',
    title: 'NIST Selects HQC as Fifth Algorithm for Post-Quantum Encryption',
    publisher: 'NIST',
    date: '2025-03-11',
    url: 'https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption',
    note: {
      fr: 'Le choix de HQC et son calendrier.',
      en: 'The selection of HQC and its calendar.',
    },
  },
  {
    id: 'openssl',
    title: 'OpenSSL 3.5 Final Release - Live',
    publisher: 'OpenSSL',
    date: '2025-04-08',
    url: 'https://openssl-library.org/post/2025-04-08-openssl-35-final-release',
    note: {
      fr: 'La première version d’OpenSSL avec les trois normes.',
      en: 'The first OpenSSL release with the three standards.',
    },
  },
  {
    id: 'eu',
    title: 'EU reinforces its cybersecurity with post-quantum cryptography',
    publisher: 'Commission européenne',
    date: '2025-06-23',
    url: 'https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography',
    note: {
      fr: 'Les échéances européennes de 2026 et 2030.',
      en: 'The European deadlines of 2026 and 2030.',
    },
  },
  {
    id: 'helpnet',
    title: 'Cloudflare moves up its post-quantum deadline as researchers narrow the path to Q-Day',
    publisher: 'Help Net Security',
    date: '2026-04-07',
    url: 'https://www.helpnetsecurity.com/2026/04/07/cloudflare-post-quantum-authentication/',
    note: {
      fr: 'Le contexte des estimations de mars 2026.',
      en: 'The context of the March 2026 estimates.',
    },
  },
  {
    id: 'physicsworld',
    title: 'New findings shorten the road to cryptographically relevant quantum computers',
    publisher: 'Physics World',
    date: '2026-05-26',
    url: 'https://physicsworld.com/a/new-findings-shorten-the-road-to-cryptographically-relevant-quantum-computers/',
    note: {
      fr: 'Les estimations de Google et d’Oratomic, avec les réserves des chercheurs.',
      en: 'The Google and Oratomic estimates, with the reservations of researchers.',
    },
  },
  {
    id: 'anthropic-hawk',
    title: 'Discovering cryptographic weaknesses with Claude',
    publisher: 'Anthropic',
    date: '2026-07-28',
    url: 'https://www.anthropic.com/news/discovering-cryptographic-weaknesses',
    note: {
      fr: 'L’attaque contre HAWK, par ceux qui l’ont trouvée.',
      en: 'The attack on HAWK, by the people who found it.',
    },
  },
  {
    id: 'cloudflare-visibility',
    title: 'Is your domain using post-quantum encryption? Now you can see for yourself',
    publisher: 'Cloudflare',
    date: '2026-09-29',
    url: 'https://blog.cloudflare.com/post-quantum-visibility/',
    note: {
      fr: 'Les mesures côté navigateur et côté serveur d’origine.',
      en: 'The measurements on the browser side and on the origin side.',
    },
  },
  {
    id: 'datacamp',
    title: 'Did Anthropic Crack Post-Quantum Encryption? What We Know',
    publisher: 'DataCamp',
    date: '2026-12-02',
    url: 'https://www.datacamp.com/blog/anthropic-post-quantum-cryptography-breakthrough',
    note: {
      fr: 'Un résumé des quatre articles de novembre et de l’avis du CIRG. Source secondaire.',
      en: 'A summary of the four November papers and of the CIRG assessment. Secondary source.',
    },
  },
  {
    id: 'foley',
    title:
      'What the New Federal Joint Statement on AI-Driven Cryptographic Advances Means for Your Business',
    publisher: 'Foley & Lardner',
    date: '2026-12-03',
    url: 'https://www.foley.com/?p=131691',
    note: {
      fr: 'La déclaration des agences américaines et le décret de juin, lus par un cabinet d’avocats. Source secondaire.',
      en: 'The statement of the US agencies and the June executive order, read by a law firm. Secondary source.',
    },
  },
  {
    id: 'cloudflare-2027',
    title: 'Cloudflare will be fully post-quantum in 2027',
    publisher: 'Cloudflare',
    date: '2026-12-03',
    url: 'https://blog.cloudflare.com/project-quantum-leap/',
    note: {
      fr: 'Le nouvel objectif de Cloudflare et la part de trafic déjà protégée.',
      en: 'The new Cloudflare target and the share of traffic already protected.',
    },
  },
  {
    id: 'anssi-avis',
    title: 'Avis de l’ANSSI sur les avancées permises par l’IA et leur impact sur la cryptographie',
    publisher: 'ANSSI',
    date: '2026-12-04',
    url: 'https://cyber.gouv.fr/actualites/avis-de-lanssi-sur-avancees-permises-par-lia-et-leur-impact-sur-la-cryptographie/',
    note: {
      fr: 'La position officielle française après les annonces de fin novembre.',
      en: 'The official French position after the announcements of late November.',
    },
  },
  {
    id: 'lmi',
    title: 'IA et cryptographie : l’ANSII appelle à accélérer la transition post-quantique',
    publisher: 'Le Monde Informatique',
    date: '2026-12-04',
    url: 'https://www.lemondeinformatique.fr/cybersecurite-conformite/ia-et-cryptographie-l-anssi-maintient-le-cap-sur-2030',
    note: {
      fr: 'Le détail de l’avis de l’ANSSI : échéances de 2027, 2028 et 2030, recommandations.',
      en: 'The details of the ANSSI opinion: the 2027, 2028 and 2030 deadlines, the recommendations.',
    },
  },
  {
    id: 'anssi-faq',
    title: 'FAQ sur la cryptographie post-quantique (PQC)',
    publisher: 'ANSSI',
    date: '2026',
    url: 'https://cyber.gouv.fr/enjeux-technologiques/cryptographie-post-quantique/faq-pqc/',
    note: {
      fr: 'La doctrine de l’ANSSI sur l’hybridation et sur les achats après 2030. Page consultée en décembre 2026.',
      en: 'The ANSSI doctrine on hybridisation and on purchases after 2030. Page read in December 2026.',
    },
  },
  {
    id: 'nist-pqc',
    title: 'Post-Quantum Cryptography',
    publisher: 'NIST CSRC',
    date: '2026-12-04',
    url: 'https://csrc.nist.gov/projects/post-quantum-cryptography',
    note: {
      fr: 'La page du projet de normalisation, dans son état du 4 décembre 2026.',
      en: 'The page of the standardisation project, as of 4 December 2026.',
    },
  },
]

/** The number of a source in the list, from 1: what a reference in the text shows. */
export function sourceNumber(id: string): number {
  return sources.findIndex((source) => source.id === id) + 1
}
