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
 * The title and the labels of the page are in the dictionaries (`techWatch`), so the routes can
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
export interface TechWatchSource {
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
export interface TechWatchStandard {
  readonly name: string
  /** Reference of the standard, when it has one. */
  readonly reference?: string
  readonly role: Localized
  readonly text: Localized
  readonly status: Localized
  readonly sources: readonly string[]
}

/** A dated fact, past or expected. */
export interface TechWatchEvent {
  /** `2024-08-13`, `2026-03`, or a bare year for a deadline. */
  readonly date: string
  readonly text: Localized
  readonly sources: readonly string[]
}

/** One point of the synthesis. */
export interface TechWatchFinding {
  readonly id: string
  readonly heading: Localized
  readonly paragraphs: Localized<readonly string[]>
  readonly sources: readonly string[]
}

/** A figure worth remembering, with where it comes from. */
export interface TechWatchFigure {
  readonly value: Localized
  readonly label: Localized
  readonly sources: readonly string[]
}

/** Date of the last revision of the whole page. */
export const updated = '2026-12-22'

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

export const standards: readonly TechWatchStandard[] = [
  {
    name: 'ML-KEM',
    reference: 'FIPS 203',
    role: { fr: 'Échange de clé', en: 'Key exchange' },
    text: {
      fr: 'Remplace l’échange Diffie-Hellman. Il est fondé sur les réseaux euclidiens. C’est lui que les navigateurs utilisent déjà, associé à X25519.',
      en: 'Replaces the Diffie-Hellman exchange. It is built on lattices. This is the one browsers already use, combined with X25519.',
    },
    status: { fr: 'Norme finale, 13 août 2024', en: 'Final standard, 13 August 2024' },
    sources: ['nist-fips', 'rfc-10024', 'cloudflare-visibility'],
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
      fr: 'Choisi le 11 mars 2025, norme en préparation, annoncée pour 2027',
      en: 'Selected on 11 March 2025, standard in preparation, announced for 2027',
    },
    sources: ['nist-hqc', 'nist-ir8547'],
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
    sources: ['nist-2022', 'nist-fips', 'nist-pqc'],
  },
]

/** What happened, oldest first. */
export const timeline: readonly TechWatchEvent[] = [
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
      fr: 'Les premiers algorithmes sont retenus, dont Kyber, Dilithium et Falcon. La NSA publie CNSA 2.0, ses exigences post-quantiques pour les systèmes de sécurité nationale américains.',
      en: 'The first algorithms are selected, among them Kyber, Dilithium and Falcon. The NSA publishes CNSA 2.0, its post-quantum requirements for US national security systems.',
    },
    sources: ['nist-2022', 'nsa-cnsa'],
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
    date: '2025-11',
    text: {
      fr: 'Microsoft rend ML-KEM et ML-DSA disponibles pour les développeurs dans Windows 11, Windows Server 2025 et .NET 10.',
      en: 'Microsoft makes ML-KEM and ML-DSA available to developers in Windows 11, Windows Server 2025 and .NET 10.',
    },
    sources: ['microsoft'],
  },
  {
    date: '2026-03-30',
    text: {
      fr: 'Google et la start-up Oratomic publient le même jour deux estimations très à la baisse de la machine nécessaire pour casser les courbes elliptiques.',
      en: 'Google and the start-up Oratomic publish, on the same day, two much lower estimates of the machine needed to break elliptic curves.',
    },
    sources: ['google-ecc', 'oratomic', 'physicsworld'],
  },
  {
    date: '2026-06-22',
    text: {
      fr: 'Un décret présidentiel américain (Executive Order 14412) demande aux agences fédérales de migrer leurs systèmes les plus importants : l’échange de clé avant fin 2030, les signatures avant fin 2031. Une règle est prévue pour leurs fournisseurs.',
      en: 'A US executive order (EO 14412) directs federal agencies to migrate their most important systems: key exchange by the end of 2030, signatures by the end of 2031. A rule is planned for their contractors.',
    },
    sources: ['eo-14412'],
  },
  {
    date: '2026-07-28',
    text: {
      fr: 'Des chercheurs d’Anthropic, aidés d’un modèle d’IA, publient une attaque contre HAWK, une signature post-quantique alors candidate au NIST. Ses auteurs la retirent le lendemain.',
      en: 'Researchers at Anthropic, helped by an AI model, publish an attack on HAWK, a post-quantum signature that was then a candidate at NIST. Its authors withdraw it the next day.',
    },
    sources: ['anthropic-hawk', 'hawk-withdrawal'],
  },
  {
    date: '2026-08',
    text: {
      fr: 'L’IETF publie la RFC 10024, qui normalise l’échange hybride dans TLS 1.3, dont X25519MLKEM768.',
      en: 'The IETF publishes RFC 10024, which standardises the hybrid exchange in TLS 1.3, including X25519MLKEM768.',
    },
    sources: ['rfc-10024'],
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
    date: '2026-10-27',
    text: {
      fr: 'Le NIST publie la version finale de son rapport IR 8547 : RSA et les courbes elliptiques seront dépréciés après 2030, puis interdits dans ses normes après 2035.',
      en: 'NIST publishes the final version of its report IR 8547: RSA and elliptic curves will be deprecated after 2030, then disallowed in its standards after 2035.',
    },
    sources: ['nist-ir8547'],
  },
  {
    date: '2026-11-25',
    text: {
      fr: 'La Commission européenne propose le Quantum Act, un règlement qui doit aussi préparer la transition post-quantique. Ce n’est encore qu’une proposition.',
      en: 'The European Commission proposes the Quantum Act, a regulation that should also prepare the post-quantum transition. It is only a proposal so far.',
    },
    sources: ['quantum-act'],
  },
  {
    date: '2026-11-30',
    text: {
      fr: 'Anthropic publie quatre articles théoriques sur les réseaux euclidiens, dont un algorithme quantique. Un groupe de cryptographes, le CIRG, conclut le jour même que l’attaque est très loin de compromettre les normes du NIST.',
      en: 'Anthropic publishes four theoretical papers on lattices, one of them a quantum algorithm. A group of cryptographers, CIRG, concludes the same day that the attack falls far short of compromising the NIST standards.',
    },
    sources: ['anthropic-lattices', 'cirg'],
  },
  {
    date: '2026-12-02',
    text: {
      fr: 'La Maison-Blanche (ONCD), la NSA et la CISA annoncent que des entreprises d’IA ont fait des découvertes qui touchent la sécurité d’une partie de la cryptographie utilisée aujourd’hui. Elles n’y voient pas de menace immédiate et généralisée, mais demandent de moderniser vite.',
      en: 'The White House (ONCD), the NSA and CISA announce that AI companies have made discoveries that affect the security of some of the cryptography used today. They do not see an immediate and widespread threat, but ask for a fast upgrade.',
    },
    sources: ['cisa'],
  },
  {
    date: '2026-12-03',
    text: {
      fr: 'Le NIST dit garder confiance dans ses normes post-quantiques, et annonce un calendrier plus serré pour abandonner les anciens algorithmes.',
      en: 'NIST says it remains confident in its post-quantum standards, and announces a tighter calendar for dropping the old algorithms.',
    },
    sources: ['nist-statement'],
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
      fr: 'L’ANSSI publie son avis sur les articles de novembre : pas d’implication pratique immédiate, et un calendrier maintenu.',
      en: 'ANSSI, the French cybersecurity agency, publishes its opinion on the November papers: no immediate practical implication, and an unchanged calendar.',
    },
    sources: ['anssi-avis'],
  },
  {
    date: '2026-12-05',
    text: {
      fr: 'Anthropic et OpenAI confirment avoir trouvé, chacun de leur côté, des faiblesses dans une partie de la cryptographie qui protège Internet. Les normes post-quantiques du NIST ne sont pas touchées, et les détails restent secrets.',
      en: 'Anthropic and OpenAI confirm that they separately found weaknesses in some of the cryptography that protects the Internet. The NIST post-quantum standards are not affected, and the details stay secret.',
    },
    sources: ['ai-joint'],
  },
]

/** What is expected, soonest first. */
export const deadlines: readonly TechWatchEvent[] = [
  {
    date: '2026',
    text: {
      fr: 'Union européenne : chaque État membre est appelé à avoir commencé sa transition avant la fin de l’année, avec une première feuille de route nationale.',
      en: 'European Union: every member state is asked to have started its transition by the end of the year, with a first national roadmap.',
    },
    sources: ['eu'],
  },
  {
    date: '2027',
    text: {
      fr: 'ANSSI : la menace quantique entre dans les exigences de qualification des produits les plus critiques. Cloudflare : tous les produits post-quantiques avant la fin de l’année. NIST : norme finale de HQC annoncée.',
      en: 'ANSSI: the quantum threat enters the qualification requirements of the most critical products. Cloudflare: every product post-quantum by the end of the year. NIST: final HQC standard announced.',
    },
    sources: ['anssi-avis', 'cloudflare-2027', 'nist-hqc'],
  },
  {
    date: '2027-01-01',
    text: {
      fr: 'NSA : tout nouvel achat pour les systèmes de sécurité nationale américains doit respecter CNSA 2.0, sauf exception.',
      en: 'NSA: every new purchase for US national security systems must comply with CNSA 2.0, barring exceptions.',
    },
    sources: ['cnsa-faq'],
  },
  {
    date: '2027-03-15',
    text: {
      fr: 'Chrome et Edge prévoient de ne plus faire confiance aux autorités de certification publiques dont la clé utilise la courbe elliptique P-256. Windows retire les racines en P-256 dès le 23 février.',
      en: 'Chrome and Edge plan to stop trusting public certification authorities whose key uses the P-256 elliptic curve. Windows removes P-256 roots from 23 February.',
    },
    sources: ['chrome-p256', 'microsoft-p256'],
  },
  {
    date: '2028',
    text: {
      fr: 'ANSSI : la même exigence de qualification s’étend aux autres produits.',
      en: 'ANSSI: the same qualification requirement extends to the other products.',
    },
    sources: ['anssi-avis'],
  },
  {
    date: '2029',
    text: {
      fr: 'Google : échéance interne pour sa propre migration.',
      en: 'Google: internal deadline for its own migration.',
    },
    sources: ['google-2029', 'physicsworld'],
  },
  {
    date: '2030',
    text: {
      fr: 'ANSSI : les systèmes sensibles devraient avoir migré avant la fin de l’année, et il ne sera ensuite plus raisonnable d’acheter un produit sans cryptographie post-quantique. Union européenne : usages à haut risque migrés avant la fin de l’année.',
      en: 'ANSSI: sensitive systems should have migrated by the end of the year, and buying a product without post-quantum cryptography will no longer be reasonable after that. European Union: high-risk uses migrated by the end of the year.',
    },
    sources: ['anssi-avis', 'anssi-faq', 'eu'],
  },
  {
    date: '2035',
    text: {
      fr: 'NIST : RSA et les courbes elliptiques sortent de ses normes après cette date. Un calendrier plus serré est annoncé, pas encore publié. Union européenne : usages à risque moyen migrés.',
      en: 'NIST: RSA and elliptic curves leave its standards after this date. A tighter calendar is announced, not published yet. European Union: medium-risk uses migrated.',
    },
    sources: ['nist-ir8547', 'nist-statement', 'eu'],
  },
]

export const figures: readonly TechWatchFigure[] = [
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
      fr: 'qubits au plus pour casser une courbe elliptique de 256 bits en 18 minutes environ, estimation de Google, mars 2026. Sa puce Willow en compte 105.',
      en: 'qubits at most to break a 256-bit elliptic curve in about 18 minutes, Google estimate, March 2026. Its Willow chip has 105.',
    },
    sources: ['google-ecc', 'physicsworld'],
  },
]

/** The synthesis: what the facts add up to at the end of 2026. */
export const findings: readonly TechWatchFinding[] = [
  {
    id: 'deployment',
    heading: {
      fr: 'Le chiffrement a basculé côté navigateur, pas encore côté serveur',
      en: 'Encryption has switched on the browser side, not yet on the server side',
    },
    paragraphs: {
      fr: [
        'En décembre 2026, 73 % des connexions humaines vers Cloudflare utilisent un échange de clé post-quantique. C’est un échange hybride : X25519 et ML-KEM ensemble. Le navigateur le fait seul, sans réglage. Depuis août, cet échange a sa norme pour TLS, la RFC 10024.',
        'Le reste du trajet suit mal. En septembre, seuls 15 % environ des serveurs d’origine utilisaient cet échange. L’authentification commence à peine : Cloudflare prévoit ses premiers certificats post-quantiques pour début 2027.',
      ],
      en: [
        'In December 2026, 73% of human connections to Cloudflare use a post-quantum key exchange. It is a hybrid exchange: X25519 and ML-KEM together. The browser does it alone, with nothing to configure. Since August, this exchange has its standard for TLS, RFC 10024.',
        'The rest of the path lags behind. In September, only about 15% of origin servers used this exchange. Authentication has barely started: Cloudflare plans its first post-quantum certificates for early 2027.',
      ],
    },
    sources: ['cloudflare-2027', 'cloudflare-visibility', 'rfc-10024'],
  },
  {
    id: 'hardware',
    heading: {
      fr: 'Sur le papier, la machine se rapproche',
      en: 'On paper, the machine is getting closer',
    },
    paragraphs: {
      fr: [
        'Les estimations baissent vite. En mars 2026, Google a estimé qu’une machine de moins de 500 000 qubits supraconducteurs casserait une courbe elliptique de 256 bits en 18 minutes environ. Le même jour, Oratomic a publié une estimation à 26 000 qubits et une dizaine de jours de calcul, avec une autre technologie.',
        'Il faut garder les proportions. La puce Willow de Google compte 105 qubits, et l’estimation d’Oratomic n’avait pas été relue par des pairs en mai. Google s’est tout de même fixé 2029 pour finir sa propre migration.',
      ],
      en: [
        'The estimates are falling fast. In March 2026, Google estimated that a machine of fewer than 500,000 superconducting qubits would break a 256-bit elliptic curve in about 18 minutes. On the same day, Oratomic published an estimate of 26,000 qubits and about ten days of computation, with another technology.',
        'This needs perspective. The Google Willow chip has 105 qubits, and the Oratomic estimate had not been peer-reviewed in May. Google has still set itself 2029 to finish its own migration.',
      ],
    },
    sources: ['google-ecc', 'oratomic', 'physicsworld', 'google-2029'],
  },
  {
    id: 'ai',
    heading: {
      fr: 'L’IA est entrée dans la cryptanalyse',
      en: 'AI has entered cryptanalysis',
    },
    paragraphs: {
      fr: [
        'C’est la nouveauté de 2026. En juillet, des chercheurs d’Anthropic ont trouvé avec un modèle d’IA une attaque contre HAWK, une signature candidate : il aurait fallu doubler la taille de ses clés pour retrouver le même niveau de sécurité, et ses auteurs l’ont retirée. Fin novembre, la même entreprise a publié quatre articles sur les réseaux euclidiens, la famille mathématique de ML-KEM et de ML-DSA.',
        'Aucune norme post-quantique publiée n’est cassée. Le CIRG, un groupe de cryptographes, a conclu que l’attaque de novembre était très loin de compromettre les normes du NIST, tout en s’attendant à ce qu’elle soit améliorée. Le NIST garde confiance dans ses normes, et l’ANSSI y voit une raison de plus de ne pas dépendre d’une seule famille d’algorithmes.',
        'L’annonce de décembre est différente : elle concerne la cryptographie classique, celle d’aujourd’hui. Selon Cloudflare, ces faiblesses s’exploitent sans ordinateur quantique. Anthropic et OpenAI ne disent pas quels algorithmes sont touchés. C’est une deuxième raison de migrer, qui s’ajoute à la machine quantique.',
      ],
      en: [
        'This is what is new in 2026. In July, researchers at Anthropic used an AI model to find an attack on HAWK, a candidate signature: its keys would have had to double in size to reach the same security level, and its authors withdrew it. At the end of November, the same company published four papers on lattices, the mathematical family of ML-KEM and ML-DSA.',
        'No published post-quantum standard is broken. CIRG, a group of cryptographers, concluded that the November attack falls far short of compromising the NIST standards, while expecting it to be improved. NIST remains confident in its standards, and ANSSI sees one more reason not to depend on a single family of algorithms.',
        'The December announcement is different: it concerns classical cryptography, the one in use today. According to Cloudflare, these weaknesses can be exploited without a quantum computer. Anthropic and OpenAI do not say which algorithms are affected. It is a second reason to migrate, on top of the quantum machine.',
      ],
    },
    sources: [
      'anthropic-hawk',
      'hawk-withdrawal',
      'cirg',
      'nist-statement',
      'anssi-avis',
      'ai-joint',
      'cloudflare-domain',
    ],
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
        'L’Union européenne demande à chaque État membre d’avoir commencé avant fin 2026, donc maintenant. Aux États-Unis, le NIST avait fixé 2035 en octobre, et annonce déjà un calendrier plus serré. Cloudflare a avancé son objectif de deux ans.',
      ],
      en: [
        'In France, ANSSI holds its course: qualification of the most critical products from 2027, of the others in 2028, and migration of sensitive systems by the end of 2030. It insists on hybridisation: the post-quantum algorithm is added to the classical one, it does not replace it.',
        'The European Union asks every member state to have started by the end of 2026, which means now. In the United States, NIST had set 2035 in October, and already announces a tighter calendar. Cloudflare has brought its target forward by two years.',
      ],
    },
    sources: ['anssi-avis', 'anssi-faq', 'eu', 'nist-ir8547', 'nist-statement', 'cloudflare-2027'],
  },
]

/** The answer to the question, in a few lines. */
export const conclusion: Localized = {
  fr: 'Fin 2026, le chiffrement des échanges est en bonne voie, surtout grâce aux navigateurs. Il reste les serveurs, l’authentification et l’inventaire. Les premières échéances tombent en 2027, et l’IA donne une deuxième raison de ne pas attendre la machine quantique.',
  en: 'At the end of 2026, the encryption of exchanges is well under way, mostly thanks to browsers. Servers, authentication and inventories remain. The first deadlines fall in 2027, and AI gives a second reason not to wait for the quantum machine.',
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
    sources: ['anssi-avis'],
  },
  {
    heading: { fr: 'Savoir où est la cryptographie', en: 'Know where the cryptography is' },
    text: {
      fr: 'Avant de migrer, il faut un inventaire : les produits qui en contiennent, les algorithmes utilisés, les données à protéger longtemps. L’ANSSI le demande à chaque organisation. Les certificats en font partie : Chrome changera ses règles dès mars 2027.',
      en: 'Before migrating, an inventory is needed: the products that contain it, the algorithms used, the data to protect for a long time. ANSSI asks every organisation for one. Certificates are part of it: Chrome will change its rules as early as March 2027.',
    },
    sources: ['anssi-faq', 'chrome-p256'],
  },
  {
    heading: { fr: 'Garder l’hybride', en: 'Keep it hybrid' },
    text: {
      fr: 'En 2026, on a trouvé des faiblesses dans une signature post-quantique candidate et dans la cryptographie classique. Associer un algorithme de chaque sorte protège tant que l’un des deux tient.',
      en: 'In 2026, weaknesses were found in a candidate post-quantum signature and in classical cryptography. Combining one algorithm of each kind protects as long as one of the two holds.',
    },
    sources: ['anssi-faq', 'anthropic-hawk', 'ai-joint'],
  },
]

/** The publications behind the page, by date. Their order gives them their number. */
export const sources: readonly TechWatchSource[] = [
  {
    id: 'nist-2022',
    title: 'NIST Announces First Four Quantum-Resistant Cryptographic Algorithms',
    publisher: 'NIST',
    date: '2022-07-05',
    url: 'https://www.nist.gov/news-events/news/2022/07/nist-announces-first-four-quantum-resistant-cryptographic-algorithms',
    note: {
      fr: 'Le premier choix d’algorithmes, six ans après l’appel de 2016.',
      en: 'The first selection of algorithms, six years after the 2016 call.',
    },
  },
  {
    id: 'nsa-cnsa',
    title:
      'NSA Releases Future Quantum-Resistant (QR) Algorithm Requirements for National Security Systems',
    publisher: 'NSA',
    date: '2022-09-07',
    url: 'https://www.nsa.gov/Press-Room/News-Highlights/Article/Article/3148990/',
    note: {
      fr: 'L’annonce de CNSA 2.0 pour les systèmes de sécurité nationale américains.',
      en: 'The announcement of CNSA 2.0 for US national security systems.',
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
    title: 'Major changes between OpenSSL 3.4 and OpenSSL 3.5.0',
    publisher: 'OpenSSL',
    date: '2025-04-08',
    url: 'https://github.com/openssl/openssl/blob/openssl-3.5/NEWS.md',
    note: {
      fr: 'Les notes de la première version d’OpenSSL avec les trois normes, réglages par défaut compris.',
      en: 'The notes of the first OpenSSL release with the three standards, default settings included.',
    },
  },
  {
    id: 'eu',
    title: 'A Coordinated Implementation Roadmap for the Transition to Post-Quantum Cryptography',
    publisher: 'Commission européenne',
    date: '2025-06-23',
    url: 'https://digital-strategy.ec.europa.eu/en/library/coordinated-implementation-roadmap-transition-post-quantum-cryptography',
    note: {
      fr: 'La feuille de route des États membres : 2026, 2030 et 2035.',
      en: 'The roadmap of the member states: 2026, 2030 and 2035.',
    },
  },
  {
    id: 'microsoft',
    title: 'Post-Quantum Cryptography APIs Now Generally Available on Microsoft Platforms',
    publisher: 'Microsoft',
    date: '2025-11',
    url: 'https://techcommunity.microsoft.com/blog/microsoft-security-blog/post-quantum-cryptography-apis-now-generally-available-on-microsoft-platforms/4469093',
    note: {
      fr: 'L’arrivée de ML-KEM et de ML-DSA dans Windows et .NET.',
      en: 'The arrival of ML-KEM and ML-DSA in Windows and .NET.',
    },
  },
  {
    id: 'google-2029',
    title: "Google's timeline for PQC migration",
    publisher: 'Google',
    date: '2026-03-25',
    url: 'https://blog.google/innovation-and-ai/technology/safety-security/cryptography-migration-timeline/',
    note: {
      fr: 'L’échéance de 2029, par Google.',
      en: 'The 2029 deadline, from Google itself.',
    },
  },
  {
    id: 'google-ecc',
    title:
      'Securing Elliptic Curve Cryptocurrencies against Quantum Vulnerabilities: Resource Estimates and Mitigations',
    publisher: 'Google Quantum AI, arXiv',
    date: '2026-03-30',
    url: 'https://arxiv.org/abs/2603.28846',
    note: {
      fr: 'L’estimation de Google : moins de 500 000 qubits.',
      en: 'The Google estimate: fewer than 500,000 qubits.',
    },
  },
  {
    id: 'oratomic',
    title: "Shor's algorithm is possible with as few as 10,000 reconfigurable atomic qubits",
    publisher: 'Oratomic, arXiv',
    date: '2026-03-30',
    url: 'https://arxiv.org/abs/2603.28627',
    note: {
      fr: 'L’estimation d’Oratomic, avec des atomes neutres.',
      en: 'The Oratomic estimate, with neutral atoms.',
    },
  },
  {
    id: 'physicsworld',
    title: 'New findings shorten the road to cryptographically relevant quantum computers',
    publisher: 'Physics World',
    date: '2026-05-26',
    url: 'https://physicsworld.com/a/new-findings-shorten-the-road-to-cryptographically-relevant-quantum-computers/',
    note: {
      fr: 'Les deux estimations comparées, avec les réserves des chercheurs.',
      en: 'The two estimates compared, with the reservations of researchers.',
    },
  },
  {
    id: 'eo-14412',
    title: 'Securing the Nation Against Advanced Cryptographic Attacks',
    publisher: 'The White House',
    date: '2026-06-22',
    url: 'https://www.whitehouse.gov/presidential-actions/2026/06/securing-the-nation-against-advanced-cryptographic-attacks/',
    note: {
      fr: 'Le texte du décret 14412.',
      en: 'The text of Executive Order 14412.',
    },
  },
  {
    id: 'anthropic-hawk',
    title: 'Discovering cryptographic weaknesses with Claude',
    publisher: 'Anthropic',
    date: '2026-07-28',
    url: 'https://www.anthropic.com/research/discovering-cryptographic-weaknesses',
    note: {
      fr: 'L’attaque contre HAWK, par ceux qui l’ont trouvée.',
      en: 'The attack on HAWK, by the people who found it.',
    },
  },
  {
    id: 'hawk-withdrawal',
    title: 'HAWK-n Key Recovery Reduces to SVP in Dimension n/2 + 1',
    publisher: 'NIST pqc-forum',
    date: '2026-07-29',
    url: 'https://groups.google.com/a/list.nist.gov/g/pqc-forum/c/2r2u6SbHun4',
    note: {
      fr: 'La liste de discussion du NIST, où les auteurs de HAWK retirent leur candidat.',
      en: 'The NIST mailing list, where the authors of HAWK withdraw their candidate.',
    },
  },
  {
    id: 'rfc-10024',
    title: 'RFC 10024: Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3',
    publisher: 'IETF',
    date: '2026-08',
    url: 'https://www.rfc-editor.org/info/rfc10024/',
    note: {
      fr: 'La norme de l’échange hybride dans TLS.',
      en: 'The standard for the hybrid exchange in TLS.',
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
    id: 'cnsa-faq',
    title:
      'Commercial National Security Algorithm Suite 2.0 and Quantum Computing Frequently Asked Questions',
    publisher: 'NSA',
    date: '2026-10',
    url: 'https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0__FAQ_v2.2.PDF',
    note: {
      fr: 'Les dates de CNSA 2.0, version 2.2 du document.',
      en: 'The dates of CNSA 2.0, version 2.2 of the document.',
    },
  },
  {
    id: 'nist-ir8547',
    title: 'IR 8547, Transition to Post-Quantum Cryptography Standards',
    publisher: 'NIST',
    date: '2026-10-27',
    url: 'https://csrc.nist.gov/pubs/ir/8547/final',
    note: {
      fr: 'Le calendrier du NIST pour abandonner RSA et les courbes elliptiques.',
      en: 'The NIST calendar for dropping RSA and elliptic curves.',
    },
  },
  {
    id: 'quantum-act',
    title: 'Proposal for a Quantum Act',
    publisher: 'Commission européenne',
    date: '2026-11-25',
    url: 'https://digital-strategy.ec.europa.eu/en/library/proposal-quantum-act',
    note: {
      fr: 'La proposition de règlement, COM(2026) 965.',
      en: 'The proposed regulation, COM(2026) 965.',
    },
  },
  {
    id: 'anthropic-lattices',
    title: 'Four papers on lattices: a Lean 4 formalization',
    publisher: 'Anthropic',
    date: '2026-11-30',
    url: 'https://github.com/anthropics/formal-math/tree/main/lattices',
    note: {
      fr: 'Les quatre articles de novembre, par leurs auteurs.',
      en: 'The four November papers, from their authors.',
    },
  },
  {
    id: 'cirg',
    title: "Initial Assessment of Anthropic's Findings on Lattice Cryptography",
    publisher: 'Cryptography Incident Review Group (CIRG)',
    date: '2026-11-30',
    url: 'https://cirg.org/statements/1/',
    note: {
      fr: 'L’évaluation des quatre articles par un groupe de cryptographes.',
      en: 'The assessment of the four papers by a group of cryptographers.',
    },
  },
  {
    id: 'cisa',
    title: 'Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities',
    publisher: 'CISA',
    date: '2026-12-02',
    url: 'https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities',
    note: {
      fr: 'La déclaration commune de l’ONCD, de la NSA et de la CISA.',
      en: 'The joint statement of ONCD, the NSA and CISA.',
    },
  },
  {
    id: 'nist-statement',
    title: 'NIST Statement on Implications of Recent Research on Cryptographic Security',
    publisher: 'NIST',
    date: '2026-12-03',
    url: 'https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security',
    note: {
      fr: 'La réaction du NIST aux annonces de fin novembre et de début décembre.',
      en: 'The NIST reaction to the announcements of late November and early December.',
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
    id: 'chrome-p256',
    title: 'Keeping HTTPS Connections Safe in Chrome',
    publisher: 'Google',
    date: '2026-12-03',
    url: 'https://blog.google/security/keeping-https-connections-safe-in-chrome/',
    note: {
      fr: 'La fin de la confiance de Chrome dans les autorités en P-256. Page mise à jour le 11 décembre.',
      en: 'The end of trust in P-256 authorities in Chrome. Page updated on 11 December.',
    },
  },
  {
    id: 'anssi-avis',
    title: 'Avis de l’ANSSI sur les avancées permises par l’IA et leur impact sur la cryptographie',
    publisher: 'ANSSI',
    date: '2026-12-04',
    url: 'https://cyber.gouv.fr/actualites/avis-de-lanssi-sur-avancees-permises-par-lia-et-leur-impact-sur-la-cryptographie/',
    note: {
      fr: 'La position officielle française et ses échéances de 2027, 2028 et 2030.',
      en: 'The official French position and its deadlines of 2027, 2028 and 2030.',
    },
  },
  {
    id: 'microsoft-p256',
    title: 'Microsoft to Remove Trust in ECDSA P-256 Root Certificates',
    publisher: 'Microsoft',
    date: '2026-12-04',
    url: 'https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md',
    note: {
      fr: 'Les dates de Windows et de Edge.',
      en: 'The dates for Windows and Edge.',
    },
  },
  {
    id: 'ai-joint',
    title: 'Joint statement from Anthropic and OpenAI on recent advances in cryptography',
    publisher: 'Anthropic, OpenAI',
    date: '2026-12-05',
    url: 'https://www.anthropic.com/news/joint-statement-cryptography',
    note: {
      fr: 'Ce que les deux entreprises disent de leurs découvertes, et ce qu’elles gardent secret.',
      en: 'What the two companies say about their findings, and what they keep secret.',
    },
  },
  {
    id: 'cloudflare-domain',
    title: "Ahead of the deadline: how Cloudflare is upgrading your domain's cryptography",
    publisher: 'Cloudflare',
    date: '2026-12-11',
    url: 'https://blog.cloudflare.com/pq-your-domain/',
    note: {
      fr: 'La lecture des annonces de décembre par Cloudflare.',
      en: 'How Cloudflare reads the December announcements.',
    },
  },
  {
    id: 'anssi-faq',
    title: 'FAQ sur la cryptographie post-quantique (PQC)',
    publisher: 'ANSSI',
    date: '2026',
    url: 'https://cyber.gouv.fr/enjeux-technologiques/cryptographie-post-quantique/faq-pqc/',
    note: {
      fr: 'La doctrine de l’ANSSI sur l’hybridation, l’inventaire et les achats après 2030. Page consultée en décembre 2026.',
      en: 'The ANSSI doctrine on hybridisation, inventories and purchases after 2030. Page read in December 2026.',
    },
  },
  {
    id: 'nist-pqc',
    title: 'Post-Quantum Cryptography',
    publisher: 'NIST CSRC',
    date: '2026-12-14',
    url: 'https://csrc.nist.gov/projects/post-quantum-cryptography',
    note: {
      fr: 'La page du projet de normalisation, dans son état du 14 décembre 2026.',
      en: 'The page of the standardisation project, as of 14 December 2026.',
    },
  },
]

/** The number of a source in the list, from 1: what a reference in the text shows. */
export function sourceNumber(id: string): number {
  return sources.findIndex((source) => source.id === id) + 1
}
