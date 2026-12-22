/**
 * Downloads the cover of every release of the Listening section.
 *
 * Why a script and not a hot link: the site is static and makes no third-party request while a
 * visitor reads it. The covers are fetched once, here, and committed with the site.
 *
 * Source: the public iTunes Search API (`/lookup`, no key needed), which returns the official
 * artwork of a release on Apple's image CDN. That CDN serves any size and format on request:
 * the script asks for a 480 px WebP, so the image is stored exactly as Apple delivers it, with
 * no local re-encoding, cropping or retouching.
 *
 * Outputs:
 * - `public/covers/<slug>.webp`, one per release of `src/content/listening.ts`;
 * - `src/content/covers-manifest.json`: what the API said about each release (title, artist,
 *   release date, copyright line, tracks and their lengths). A test compares it with the hand-written data, so a wrong year or a release
 *   without a cover fails the build instead of shipping.
 *
 * Usage: `bun run covers:fetch` (after any change to the shelf).
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

import { COVER_SIZE, type Release, releases } from '../src/content/listening.ts'

/** The storefront that carries every release of the shelf. */
const STOREFRONT = 'jp'

interface LookupResult {
  readonly collectionName: string
  readonly artistName: string
  readonly releaseDate: string
  readonly artworkUrl100: string
  readonly collectionViewUrl: string
  readonly copyright: string
}

interface TrackResult {
  readonly trackName: string
  readonly trackNumber: number
  readonly trackTimeMillis: number
}

function isTrackResult(value: unknown): value is TrackResult {
  if (typeof value !== 'object' || value === null) return false
  return ['trackName', 'trackNumber', 'trackTimeMillis'].every((field) => field in value)
}

/** The API answers with untyped JSON: check the few fields this script relies on. */
function isLookupResult(value: unknown): value is LookupResult {
  if (typeof value !== 'object' || value === null) return false
  return ['collectionName', 'artistName', 'releaseDate', 'artworkUrl100', 'copyright'].every(
    (field) => field in value,
  )
}

const root = path.resolve(import.meta.dir, '..')
const coverDirectory = path.join(root, 'public/covers')
await mkdir(coverDirectory, { recursive: true })

/** Downloads one cover and returns what the API said about its release. */
async function fetchCover(release: Release) {
  const lookup = await fetch(
    `https://itunes.apple.com/lookup?id=${release.appleId}&country=${STOREFRONT}&entity=song`,
  )
  const body: unknown = await lookup.json()
  const results: unknown =
    typeof body === 'object' && body !== null && 'results' in body ? body.results : undefined
  // The release comes first, then its tracks.
  const found: readonly unknown[] = Array.isArray(results) ? results : []
  const [result, ...songs] = found
  if (!isLookupResult(result)) throw new Error(`No release found for ${release.slug}`)
  const tracks = songs
    .filter(isTrackResult)
    .toSorted((a, b) => a.trackNumber - b.trackNumber)
    .map((track) => ({
      name: track.trackName,
      seconds: Math.round(track.trackTimeMillis / 1000),
    }))

  // ".../100x100bb.jpg" is a size and format request: ask for the size the site displays.
  const artwork = result.artworkUrl100.replace(
    /\/\d+x\d+bb\.\w+$/,
    `/${COVER_SIZE}x${COVER_SIZE}bb.webp`,
  )
  const image = await fetch(artwork)
  if (!image.ok) throw new Error(`Cover of ${release.slug}: HTTP ${image.status}`)
  const bytes = await image.arrayBuffer()
  await Bun.write(path.join(coverDirectory, `${release.slug}.webp`), bytes)
  process.stdout.write(`${release.slug}: ${bytes.byteLength} bytes\n`)

  return [
    release.slug,
    {
      appleId: release.appleId,
      title: result.collectionName,
      artist: result.artistName,
      released: result.releaseDate.slice(0, 10),
      copyright: result.copyright,
      source: result.collectionViewUrl.replace(/\?.*$/, ''),
      bytes: bytes.byteLength,
      tracks,
    },
  ] as const
}

const manifest = Object.fromEntries(await Promise.all(releases.map(fetchCover)))

await Bun.write(
  path.join(root, 'src/content/covers-manifest.json'),
  `${JSON.stringify(manifest, null, 2)}
`,
)
