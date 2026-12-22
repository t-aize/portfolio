/**
 * What Tom listens to: a short list of releases, picked by hand.
 *
 * The records are a way of drawing music, nothing more: Tom listens to these tracks, he does
 * not own the discs, and no text of the site may say or suggest that he does. The covers are
 * not drawn or recoloured: they are the official artwork, downloaded once by
 * `scripts/fetch-covers.ts` from the public iTunes Search API, and every release is credited
 * and links to its page on Apple Music. Album artwork © the respective labels and artists,
 * shown for commentary; removed on request.
 *
 * Why no embed and no "now playing" API: embeds bring third-party scripts and cookies, and a
 * live API needs a backend this static site does not have. A shelf chosen by hand says more.
 *
 * Titles and artist names follow the official release pages, not the spelling heard in
 * conversation. After adding or changing a release, run `bun run covers:fetch`.
 */
import type { Localized } from '../lib/locale.ts'

/** Where a release stands: in the current rotation, or one Tom always comes back to. */
export type ReleaseGroup = 'on-repeat' | 'returning'

/** The groups, in display order. */
export const RELEASE_GROUPS: readonly ReleaseGroup[] = ['on-repeat', 'returning']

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
  /** Year of first release. */
  readonly year: number
  readonly kind: 'single' | 'album'
  /** Apple Music collection id: the key used to fetch the cover and build the link. */
  readonly appleId: number
  /** A sentence of Tom's about the music. It talks about listening, never about owning. */
  readonly note: Localized
  /** Tom's favourite. One release at most: it wears a sticker on its sleeve. */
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
  /** A colour picked by eye from the cover: the light the section takes when it is on top. */
  readonly tint: string
  readonly group: ReleaseGroup
}

/** The shelf, in display order: what is on repeat first, then the album Tom returns to. */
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
    tint: '#c2566a',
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
      fr: 'Milk Talk est un duo : un multi-instrumentiste né dans le New Jersey et installé à Himeji, et Q.i, chanteuse et artiste visuelle de Tokyo. Single sorti le 4 mars 2026 chez Inaka Disco.',
      en: 'Milk Talk is a duo: a multi-instrumentalist born in New Jersey who lives in Himeji, and Q.i, a singer and visual artist from Tokyo. A single released on 4 March 2026 on Inaka Disco.',
    },
    tint: '#b8603a',
    group: 'on-repeat',
  },
  {
    slug: 'labyrinth',
    title: 'Labyrinth',
    originalTitle: 'ラビリンス',
    artist: 'Mondo Grosso',
    year: 2017,
    kind: 'single',
    appleId: 1226343415,
    note: {
      fr: 'Un des morceaux que j’écoute en boucle.',
      en: 'One of the tracks I listen to on repeat.',
    },
    label: 'avex',
    released: '2017-04-28',
    // Source: Apple Music (date, label); mdpr.jp/music/detail/1691933 (voice, Hong Kong video in
    // one take, first album in fourteen years).
    fact: {
      fr: 'Mondo Grosso est le projet solo de Shinichi Osawa. Hikari Mitsushima, actrice, y chante, et danse dans le clip, tourné à Hong Kong en un seul plan. Sorti le 28 avril 2017.',
      en: 'Mondo Grosso is the solo project of Shinichi Osawa. Hikari Mitsushima, an actress, sings on it and dances in the video, shot in Hong Kong in a single take. Released on 28 April 2017.',
    },
    tint: '#2f9a93',
    group: 'on-repeat',
  },
  {
    slug: 'gene',
    title: 'GENE',
    artist: 'Ako',
    originalArtist: 'a子',
    year: 2024,
    kind: 'album',
    appleId: 1752992571,
    note: {
      fr: 'L’album que je réécoute toujours. On y retrouve Love Is Always.',
      en: 'The album I always listen to again. Love Is Always is on it.',
    },
    label: 'IRORI Records',
    released: '2024-07-10',
    // Source: Apple Music (date, label, thirteen tracks); lp.p.pia.jp/article/news/374785 (first
    // album); ndlsearch.ndl.go.jp/en/books/R100000002-I033494917 (track list).
    fact: {
      fr: 'Le premier album d’Ako, sorti le 10 juillet 2024 chez IRORI Records, un label de Pony Canyon. Treize titres.',
      en: 'The first album by Ako, released on 10 July 2024 on IRORI Records, a label of Pony Canyon. Thirteen tracks.',
    },
    tint: '#c8323a',
    group: 'returning',
  },
]

/** Public path of a release's cover, as written by `scripts/fetch-covers.ts`. */
export function coverPath(slug: string): string {
  return `/covers/${slug}.webp`
}

/** Side of the square cover images, in pixels: sharp at the size of the front sleeve on a dense screen. */
export const COVER_SIZE = 800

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
