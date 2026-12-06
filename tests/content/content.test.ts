/**
 * Checks on the content files: the things a typo or a forgotten step would break silently.
 */
import { describe, expect, test } from 'bun:test'
import path from 'node:path'

import covers from '#/content/covers-manifest.json'
import { en } from '#/content/i18n/en'
import { fr } from '#/content/i18n/fr'
import { japanese } from '#/content/japanese'
import { japaneseCharacters } from '#/content/japanese-characters'
import { coverPath, formatOf, releases, releaseUrl } from '#/content/listening'
import { contentPaths, sitePages } from '#/content/pages'
import { findTrack, projects } from '#/content/projects'
import subset from '#/design/fonts/subset-manifest.json'

const root = path.resolve(import.meta.dir, '../..')

/** Every key path of a nested object, for example "colophon.sections.idea.heading". */
function keyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix]
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix === '' ? key : `${prefix}.${key}`),
  )
}

describe('dictionaries', () => {
  test('French and English have exactly the same keys', () => {
    expect(keyPaths(en)).toEqual(keyPaths(fr))
  })

  test('no string is left empty', () => {
    for (const dictionary of [fr, en]) {
      expect(JSON.stringify(dictionary)).not.toContain('""')
    }
  })
})

describe('pages', () => {
  test('every page exists in both languages, with hreflang alternates', () => {
    const pages = sitePages()
    expect(pages).toHaveLength(contentPaths().length * 2)

    const home = pages.find((page) => page.path === '/en')
    expect(home?.alternates.map((alternate) => alternate.hreflang)).toEqual([
      'fr',
      'en',
      'x-default',
    ])
  })

  test('every project has a page, and no two share a slug', () => {
    const slugs = projects.map((project) => project.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(contentPaths()).toContain(`/catalogue/${slug}`)
  })

  test('a track knows its neighbours', () => {
    const second = findTrack(projects[1]?.slug ?? '')
    expect(second?.number).toBe('02')
    expect(second?.previous).toBe(projects[0])
    expect(second?.next).toBe(projects[2])
    expect(findTrack('nope')).toBeUndefined()
  })

  test('a private project is described, never linked', () => {
    expect(findTrack('wyck')?.project.repository).toBeUndefined()
  })
})

describe('japanese', () => {
  test('the subset font contains every Japanese character of the site', () => {
    // Fails after a change to the vocabulary or to a Japanese title: run `bun run fonts:subset`.
    expect(subset.characters).toEqual(japaneseCharacters())
  })

  test('every term comes with what a reviewer needs to check it', () => {
    for (const term of Object.values(japanese)) {
      expect(term.reading).not.toBe('')
      expect(term.meaning).not.toBe('')
    }
  })
})

describe('listening shelf', () => {
  test('before 1990 a release is a vinyl record, afterwards a compact disc', () => {
    expect(formatOf(1977)).toBe('vinyl')
    expect(formatOf(1989)).toBe('vinyl')
    expect(formatOf(1990)).toBe('cd')
    expect(formatOf(2026)).toBe('cd')
  })

  test('the shelf shows both formats', () => {
    const formats = new Set(releases.map((release) => formatOf(release.year)))
    expect(formats).toEqual(new Set(['cd', 'vinyl']))
  })

  test.each(releases.map((release) => [release.slug, release] as const))(
    '%s has its cover, and its year matches the official release date',
    async (slug, release) => {
      // Fails after adding a release: run `bun run covers:fetch`.
      const cover = Bun.file(path.join(root, 'public', coverPath(slug)))
      expect(await cover.exists()).toBe(true)

      const fetched: { released: string; appleId: number } | undefined = Object.entries(
        covers,
      ).find(([key]) => key === slug)?.[1]
      expect(fetched?.appleId).toBe(release.appleId)
      expect(fetched?.released.slice(0, 4)).toBe(String(release.year))
      expect(releaseUrl(release)).toContain(String(release.appleId))
    },
  )
})
