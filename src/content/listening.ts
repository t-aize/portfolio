/**
 * What Tom listens to: a short list of releases, picked by hand.
 *
 * The records are a way of drawing music, nothing more: Tom listens to these tracks, he does
 * not own the discs, and no text of the site may say or suggest that he does. Each release is
 * drawn as the physical object it would have been when it came out (see `formatOf`), with
 * its real cover. The covers are not drawn or recoloured: they are the
 * official artwork, downloaded once by `scripts/fetch-covers.ts` from the public iTunes Search
 * API, and every release is credited and links to its page on Apple Music. Album artwork ©
 * the respective labels and artists, shown for commentary; removed on request.
 *
 * Why no embed and no "now playing" API: embeds bring third-party scripts and cookies, and a
 * live API needs a backend this static site does not have. A shelf chosen by hand says more.
 *
 * Titles and artist names follow the official release pages, not the spelling heard in
 * conversation. After adding or changing a release, run `bun run covers:fetch`.
 */
import type { Localized } from '../lib/locale.ts'

/** The physical format a release is shown in. */
export type Format = 'vinyl' | 'cd'

/**
 * The rule that decides the object: a release first published before 1990 is a vinyl record,
 * anything later is a compact disc in a jewel case. One rule, no exception, so the shelf also
 * reads as a timeline.
 */
export const CD_ERA_STARTS = 1990

export function formatOf(year: number): Format {
  return year < CD_ERA_STARTS ? 'vinyl' : 'cd'
}

export interface Release {
  /** Stable identifier: file name of the cover and anchor of the object. */
  readonly slug: string
  /** Title as displayed. */
  readonly title: string
  /** Official title when it is written in Japanese on the release. Rendered with `lang="ja"`. */
  readonly originalTitle?: string
  readonly artist: string
  /** Official spelling of the artist name when it is not plain Latin. */
  readonly originalArtist?: string
  /** Year of first release: decides the format. */
  readonly year: number
  readonly kind: 'single' | 'album'
  /** Apple Music collection id: the key used to fetch the cover and build the link. */
  readonly appleId: number
  /** A sentence of Tom's about the music. It talks about listening, never about owning. */
  readonly note: Localized
  /**
   * Tom's favourite. One record at most: it wears a sticker on its case, the way a Japanese
   * pressing carries one on its shrink-wrap, and "Coup de cœur" is printed with its details.
   */
  readonly favourite?: true
  /** The label that released it, as it is written on the release. */
  readonly label: string
  /** Day of first release, `YYYY-MM-DD`. */
  readonly released: string
  /**
   * One or two verifiable facts about the release: who, when, on which label. Not an opinion
   * and not a slogan. The source of each is noted next to it, and was checked in December 2026.
   */
  readonly fact: Localized
  /**
   * Whether the release is in the current rotation, one Tom keeps returning to, or the hidden
   * one, which only shows once every other record has been opened.
   */
  readonly group: 'on-repeat' | 'returning' | 'promo'
}

/**
 * The shelf, in display order: the three on repeat first, then the album Tom returns to, and
 * last the hidden record (see `group`).
 *
 * Adding a record takes one entry here (find the `appleId` in the release's Apple Music URL)
 * and one run of `bun run covers:fetch`. The format, the cover and the link follow.
 *
 * The notes are Tom's own words (December 2026). The facts are sourced one by one.
 */
export const releases: readonly Release[] = [
  {
    slug: 'love-is-always',
    title: 'Love Is Always',
    originalTitle: '愛はいつも',
    artist: 'Ako',
    originalArtist: 'a子',
    year: 2022,
    kind: 'single',
    appleId: 1649266890,
    note: {
      fr: 'Le morceau que j’écoute le plus en ce moment.',
      en: 'The track I listen to the most right now.',
    },
    label: 'londog',
    released: '2022-10-26',
    // Source: Apple Music (date, label); natalie.mu/music/pp/akolondog and her last.fm biography (londog).
    fact: {
      fr: 'Single sorti le 26 octobre 2022 chez londog, l’équipe créative que mène Ako et qui lui sert aussi de label.',
      en: 'A single released on 26 October 2022 on londog, the creative team Ako leads, which is also her label.',
    },
    group: 'on-repeat',
  },
  {
    slug: 'the-bay-edit',
    title: 'The Bay (Edit)',
    artist: 'Milk Talk',
    year: 2026,
    kind: 'single',
    appleId: 1877617252,
    note: {
      fr: 'Mon coup de cœur. C’est celui que j’écoute quand je travaille.',
      en: 'My favourite. It is the one I listen to when I work.',
    },
    favourite: true,
    label: 'Inaka Disco',
    released: '2026-03-04',
    // Source: Apple Music (date, label); dancingvinyl.com/release/1771841903/milk-talk-medusa (the duo).
    fact: {
      fr: 'Milk Talk est un duo : un multi-instrumentiste né dans le New Jersey et installé à Himeji, et Q.i, chanteuse et artiste visuelle de Tokyo. Single sorti le 4 mars 2026 chez Inaka Disco.',
      en: 'Milk Talk is a duo: a multi-instrumentalist born in New Jersey who lives in Himeji, and Q.i, a singer and visual artist from Tokyo. A single released on 4 March 2026 on Inaka Disco.',
    },
    group: 'on-repeat',
  },
  {
    slug: 'milk-and-honey',
    title: 'Milk and Honey',
    artist: 'Milk Talk',
    year: 2026,
    kind: 'single',
    appleId: 6788689944,
    note: {
      fr: 'Le même duo, et un morceau que je réécoute souvent. Je l’aime beaucoup aussi.',
      en: 'The same duo, and a track I come back to often. I love it too.',
    },
    label: 'Inaka Disco',
    released: '2026-08-05',
    // Source: Apple Music (date, label); coolestsound.jp/Milk_Talk_Milk_Talk/2023.11.08/014668 (first album).
    fact: {
      fr: 'Single sorti le 5 août 2026 chez Inaka Disco, le label qui publie le duo depuis son premier album, en novembre 2023.',
      en: 'A single released on 5 August 2026 on Inaka Disco, the label that has released the duo since its first album, in November 2023.',
    },
    group: 'on-repeat',
  },
  {
    slug: 'twilight-zone',
    title: 'TWILIGHT ZONE',
    artist: 'Minako Yoshida',
    year: 1977,
    kind: 'album',
    appleId: 1536908399,
    note: {
      fr: 'Le seul album que je cite par son nom, parce qu’il est vraiment bien, du premier au dernier titre.',
      en: 'The one album I mention by name, because it is really good, from the first track to the last.',
    },
    label: 'RCA',
    released: '1977-03-25',
    // Source: wom.de listing of the reissue (date, co-production, nine songs); comealongradio.blogspot.com/2022/03/twilight-zone-minako-yoshida-1977.html.
    fact: {
      fr: 'Album sorti le 25 mars 1977 chez RCA. Neuf titres, coproduits par Minako Yoshida et Tatsuro Yamashita.',
      en: 'An album released on 25 March 1977 on RCA. Nine tracks, co-produced by Minako Yoshida and Tatsuro Yamashita.',
    },
    group: 'returning',
  },
  {
    // The hidden record. Title, artists and date are those of the single on Apple Music:
    // "In Love With Myself (from Cyberpunk: Edgerunners 2) - Single", released 2026-10-20.
    slug: 'in-love-with-myself',
    title: 'In Love With Myself',
    artist: 'Kalman Chodakiewitz, Eli Shiffman & Petite Meller',
    year: 2026,
    kind: 'single',
    appleId: 6826369313,
    note: {
      fr: 'Celui qu’on ne trouve qu’en ouvrant tous les autres.',
      en: 'The one you only find by opening all the others.',
    },
    label: 'Milan Records',
    released: '2026-10-20',
    // Source: Apple Music (date, label); finalweapon.net/2026/10/20/cyberpunk-edgerunners-2-soundtrack-score-streaming.
    fact: {
      fr: 'Single sorti le 20 octobre 2026 chez Milan Records, le jour où la bande originale de Cyberpunk: Edgerunners 2 est parue.',
      en: 'A single released on 20 October 2026 on Milan Records, the day the soundtrack of Cyberpunk: Edgerunners 2 came out.',
    },
    group: 'promo',
  },
]

/** The records everyone sees: the hidden one is not among them. */
export const shelfReleases: readonly Release[] = releases.filter(
  (release) => release.group !== 'promo',
)

/** The hidden record, shown once every record of `shelfReleases` has been opened. */
export const promoRelease: Release | undefined = releases.find(
  (release) => release.group === 'promo',
)

/**
 * What is scratched near the centre of a disc. On a real record that band carries what
 * identifies the pressing, so this one carries what identifies the release: its label and its
 * date. Only someone who takes the disc out and looks closely reads it, and the same facts are
 * written in full in the details of the release.
 */
export function etchingOf(release: Pick<Release, 'label' | 'released'>): string {
  return `${release.label} ${release.released}`.toUpperCase()
}

/** Public path of a release's cover, as written by `scripts/fetch-covers.ts`. */
export function coverPath(slug: string): string {
  return `/covers/${slug}.webp`
}

/** Side of the square cover images, in pixels. */
export const COVER_SIZE = 480

/** The release's page on Apple Music. The `geo` host sends each visitor to their own store. */
export function releaseUrl(release: Release): string {
  return `https://geo.music.apple.com/album/_/${release.appleId}`
}

/** Every non-Latin character of the official titles and names, for the Japanese font subset. */
export function listeningCharacters(): string[] {
  const characters = new Set<string>()
  for (const release of releases) {
    for (const text of [release.originalTitle, release.originalArtist]) {
      for (const character of text ?? '') characters.add(character)
    }
  }
  return [...characters]
}
