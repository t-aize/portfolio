/**
 * Checks on the content files: the things a typo or a forgotten step would break silently.
 */
import { describe, expect, test } from 'bun:test'
import path from 'node:path'

import { aboutNotes, statementNotes } from '#/content/annotations'
import covers from '#/content/covers-manifest.json'
import { figures } from '#/content/figures'
import { en } from '#/content/i18n/en'
import { fr } from '#/content/i18n/fr'
import { japanese } from '#/content/japanese'
import { japaneseCharacters } from '#/content/japanese-characters'
import { coverPath, releases, releaseUrl } from '#/content/listening'
import { contentPaths, sitePages } from '#/content/pages'
import { about } from '#/content/profile'
import { findTrack, projects } from '#/content/projects'
import subset from '#/design/fonts/subset-manifest.json'
import { code39 } from '#/features/listening/code39'
import { pressingOf } from '#/features/listening/shelf'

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
    for (const slug of ['wyck', 'odm']) {
      const project = findTrack(slug)?.project
      expect(project?.repository).toBeUndefined()
      expect(project?.reading).toBeUndefined()
      // No address in the text either, in any language.
      expect(JSON.stringify(project)).not.toMatch(/https?:|github\.com/u)
    }
  })

  test('the three main projects show their architecture, their choices and their numbers', () => {
    for (const slug of ['wyck', 'odm', 'cvault']) {
      const body = findTrack(slug)?.project.body
      for (const passages of [body?.fr ?? [], body?.en ?? []]) {
        expect(passages.filter((passage) => passage.diagram !== undefined)).toHaveLength(1)
        expect(passages.flatMap((passage) => passage.points ?? [])).toHaveLength(3)
        expect(passages.flatMap((passage) => passage.measures ?? [])).toHaveLength(4)
      }
    }
  })

  test('both languages of a project are built the same way', () => {
    for (const { body } of projects) expect(keyPaths(body.en)).toEqual(keyPaths(body.fr))
  })

  test('a public project says what to read first, and its files exist', async () => {
    for (const project of projects) {
      if (project.repository !== undefined) expect(project.reading?.length).toBeGreaterThan(1)
    }
    // Only the files of this repository can be looked up from here.
    const own = findTrack('portfolio')?.project.reading ?? []
    const found = await Promise.all(
      own.map((file) => Bun.file(path.join(root, file.path)).exists()),
    )
    expect(found).not.toContain(false)
  })
})

describe('notes and demonstrations', () => {
  test.each(['fr', 'en'] as const)('in %s, every note has its word in the text', (locale) => {
    const statement = { fr, en }[locale].home.statement
    for (const { term } of statementNotes[locale]) expect(statement).toContain(term)
    for (const { term } of aboutNotes[locale]) expect(about[locale].join(' ')).toContain(term)
  })

  test('both languages have the same demonstrations', () => {
    expect(keyPaths(figures.en)).toEqual(keyPaths(figures.fr))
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
      expect(term.meaning.fr).not.toBe('')
      expect(term.meaning.en).not.toBe('')
    }
  })
})

describe('listening shelf', () => {
  test('every record has its tracks, and a word that a barcode can write', () => {
    for (const release of releases) {
      const { tracks } = pressingOf(release)
      expect(tracks.length).toBeGreaterThan(0)
      for (const track of tracks) expect(track.seconds).toBeGreaterThan(0)
    }
    for (const { listening } of [fr, en]) {
      expect(listening.codes).toHaveLength(releases.length)
      for (const code of listening.codes) expect(() => code39(code)).not.toThrow()
    }
  })

  test('one favourite at most, and every release has a colour', () => {
    expect(releases.filter((release) => release.favourite)).toHaveLength(1)
    for (const release of releases) expect(release.tint).toMatch(/^#[0-9a-f]{6}$/u)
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
