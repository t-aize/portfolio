/**
 * What Tom listens to: a short list of releases, picked by hand.
 *
 * The records are a way of drawing music, nothing more: Tom listens to these tracks, he does
 * not own the discs, and no text of the site may say or suggest that he does. Each release is
 * drawn as the physical object it would have been when it came out (see `formatOf`), with
 * its real cover. The covers are not drawn or altered: they are the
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
   * A few words scratched near the centre of the disc, the way cutting engineers leave a
   * message in the run-out groove of a record. Capitals, in correct French: accents and
   * apostrophe included. Only someone who takes the disc out and looks closely reads it; the
   * same words are given to screen readers in the details of the record.
   */
  readonly etching: Localized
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
 * TODO(tom): the notes and the etchings were drafted for you: rewrite them in your own words.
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
    etching: { fr: 'BIEN VU', en: 'WELL SPOTTED' },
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
      fr: 'Celui que j’écoute en travaillant.',
      en: 'The one I listen to while I work.',
    },
    etching: { fr: 'PRENDS TON TEMPS', en: 'TAKE YOUR TIME' },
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
      fr: 'Le même duo, quelques mois plus tard.',
      en: 'The same duo, a few months later.',
    },
    etching: { fr: 'IL Y A UNE FACE B', en: 'THERE IS A B SIDE' },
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
      fr: 'Le seul album que je cite par son nom.',
      en: 'The one album I mention by name.',
    },
    etching: { fr: 'IL Y A UN MORCEAU CACHÉ', en: 'THERE IS A HIDDEN TRACK' },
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
      fr: 'Tiré de la bande originale de Cyberpunk: Edgerunners 2.',
      en: 'From the soundtrack of Cyberpunk: Edgerunners 2.',
    },
    etching: { fr: 'MERCI D’AVOIR CHERCHÉ', en: 'THANK YOU FOR LOOKING' },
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
