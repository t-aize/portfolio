/**
 * Punctuation: the text of the site is typed the way a person types it.
 *
 * Some characters are almost never typed by hand on a keyboard and have become the signature
 * of machine-written text: the em dash above all, then the en dash used as a pause, arrows and
 * ellipsis characters in prose, bullets and middle dots used as separators, check marks and
 * emoji. None of them may appear in what a visitor reads, hears or finds in a search result.
 * The rule is kept simple so it cannot rot: these characters are refused everywhere in the
 * source, comments included, and in the README.
 *
 * What is typography and not a tell stays: French guillemets and no-break spaces, the
 * typographic apostrophe in French, and the copyright signs of the credit lines.
 * English strings use the straight quotes a keyboard produces.
 */
import { describe, expect, test } from 'bun:test'
import path from 'node:path'

import { Glob } from 'bun'

import { NotFound } from '#/components/not-found'
import { SiteFooter } from '#/components/site-footer'
import { Spine } from '#/components/spine'
import { cv, cvHeadings, cvInterface } from '#/content/cv'
import { en } from '#/content/i18n/en'
import { fr } from '#/content/i18n/fr'
import { releases } from '#/content/listening'
import { about, now, nowUpdated, path as background } from '#/content/profile'
import { findTrack, projects } from '#/content/projects'
import * as techWatch from '#/content/tech-watch'
import { pageTitle } from '#/lib/seo'
import { ColophonPage } from '#/pages/colophon'
import { CvPage } from '#/pages/cv'
import { HomePage } from '#/pages/home'
import { LegalPage } from '#/pages/legal'
import { ListeningPage } from '#/pages/listening'
import { ProjectPage } from '#/pages/project'
import { TechWatchPage } from '#/pages/tech-watch'

import { renderAt } from '../helpers/render'

const root = path.resolve(import.meta.dir, '../..')

/** Em dash, en dash, horizontal bar: the first thing a reader notices. */
const DASHES = /[‒-―]/u

/** Arrows, ellipsis, bullets and middle dots, check marks, stars, and any emoji. */
const ORNAMENTS = /[←-⇿…•·✓✔★☆]|\p{Extended_Pictographic}/u

/** Curly quotes: fine in French, where they are typed, a tell in English. */
const CURLY = /[‘’“”]/u

/** Copyright signs count as pictographs in Unicode. Here they are content: the credits. */
const COPYRIGHT_SIGNS = /[©®℗]/gu

/** Every string found anywhere inside a value. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value !== 'object' || value === null) return []
  return Object.values(value).flatMap((child) => strings(child))
}

/** The strings of `value` that match `pattern`, for a readable failure. */
function offending(value: unknown, pattern: RegExp): string[] {
  return strings(value).filter((text) => pattern.test(text.replaceAll(COPYRIGHT_SIGNS, '')))
}

/** What a rendered page says: its text, and the attributes that are read or shown. */
function spoken(container: HTMLElement): string {
  const attributes = [...container.querySelectorAll('[aria-label], [title], [alt]')].flatMap(
    (element) => ['aria-label', 'title', 'alt'].map((name) => element.getAttribute(name) ?? ''),
  )
  return [container.textContent, ...attributes].join('\n')
}

/** The lines of a file that carry a refused character, as "file:line". */
async function tellsIn(file: string): Promise<string[]> {
  const lines = (await Bun.file(path.join(root, file)).text()).split('\n')
  return lines.flatMap((line, index) => {
    const text = line.replaceAll(COPYRIGHT_SIGNS, '')
    return DASHES.test(text) || ORNAMENTS.test(text) ? [`${file}:${index + 1}`] : []
  })
}

describe('source files', () => {
  test('no dash wider than a hyphen, and no ornament, anywhere in the code or the README', async () => {
    const patterns = ['src/**/*.{ts,tsx,css}', 'scripts/*.ts', 'README.md', 'public/*.{txt,svg}']
    const listings = await Promise.all(
      patterns.map(async (pattern) => Array.fromAsync(new Glob(pattern).scan(root))),
    )
    const found = await Promise.all(listings.flat().map(async (file) => tellsIn(file)))

    expect(listings.flat().length).toBeGreaterThan(50)
    expect(found.flat()).toEqual([])
  })
})

describe('content', () => {
  const french = [fr, about.fr, now.fr, nowUpdated.fr]
  const english = [en, about.en, now.en, nowUpdated.en]
  const shared = [projects, releases, background, techWatch, cv, cvHeadings, cvInterface]

  test('no dash and no ornament in any string, in either language', () => {
    for (const pattern of [DASHES, ORNAMENTS]) {
      expect(offending([french, english, shared], pattern)).toEqual([])
    }
  })

  test('English uses straight quotes', () => {
    const localized = strings(englishOf(shared))
    expect(offending([english, localized], CURLY)).toEqual([])
  })

  test('page titles are joined with a bar, not a dash', () => {
    expect(pageTitle('Colophon')).toBe('Colophon | Tom B.')
    expect(fr.home.title).toBe('Tom B., développeur')
    expect(en.home.title).toBe('Tom B., developer')
  })
})

/** The English side of every `{ fr, en }` pair inside a value. */
function englishOf(value: unknown): unknown[] {
  if (typeof value !== 'object' || value === null) return []
  // The drawing of an architecture sits in both languages of a page, and holds such pairs itself.
  if ('en' in value && 'fr' in value) return [withoutFrench(value.en)]
  return Object.values(value).flatMap((child) => englishOf(child))
}

/** A value where every `{ fr, en }` pair has become its English side. */
function withoutFrench(value: unknown): unknown {
  if (typeof value !== 'object' || value === null) return value
  if ('en' in value && 'fr' in value) return withoutFrench(value.en)
  return Object.values(value).map((child) => withoutFrench(child))
}

describe('rendered pages', () => {
  const pages = [
    ['/', <HomePage key="home" />],
    ['/en', <HomePage key="home" />],
    ['/colophon', <ColophonPage key="colophon" />],
    ['/en/colophon', <ColophonPage key="colophon" />],
    ['/tech-watch', <TechWatchPage key="tech-watch" />],
    ['/en/tech-watch', <TechWatchPage key="tech-watch" />],
    ['/cv', <CvPage key="cv" />],
    ['/en/cv', <CvPage key="cv" />],
    ['/listening', <ListeningPage key="listening" />],
    ['/en/listening', <ListeningPage key="listening" />],
    ['/legal', <LegalPage key="legal" />],
    ['/en/legal', <LegalPage key="legal" />],
    ['/', <NotFound key="404" />],
    ['/en', <SiteFooter key="footer" />],
    ['/', <Spine key="spine" />],
  ] as const

  test.each(projects.map((project) => project.slug))(
    'the page of %s carries no tell, in either language',
    async (slug) => {
      const track = findTrack(slug)
      if (track === undefined) throw new Error(`No project named ${slug}`)
      for (const prefix of ['', '/en']) {
        // One page at a time: they share the router of the helper.
        // eslint-disable-next-line no-await-in-loop
        const { container, unmount } = await renderAt(
          `${prefix}/projects/${slug}`,
          <ProjectPage track={track} />,
        )
        const text = spoken(container)
        expect(text).not.toMatch(DASHES)
        expect(text).not.toMatch(ORNAMENTS)
        unmount()
      }
    },
  )

  test.each(pages)('%s: nothing read, heard or shown carries a tell', async (url, page) => {
    const { container } = await renderAt(url, page)
    const text = spoken(container).replaceAll(COPYRIGHT_SIGNS, '')
    expect(text).not.toMatch(DASHES)
    expect(text).not.toMatch(ORNAMENTS)
  })
})
