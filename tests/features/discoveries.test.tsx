/**
 * The things to find: the browser's memory, the stamp card, the hidden track that takes its
 * place, and what is scratched on the discs. Also what was taken out: the site has one
 * sentence on its cover and one list of other projects, on both sides.
 */
import { describe, expect, test } from 'bun:test'

import { act, fireEvent, screen } from '@testing-library/react'

import { SiteFooter } from '#/components/site-footer'
import { en } from '#/content/i18n/en'
import { fr } from '#/content/i18n/fr'
import { etchingOf, promoRelease, releases, shelfReleases } from '#/content/listening'
import { otherProjects } from '#/content/projects/others'
import { Cover } from '#/features/cover/cover'
import {
  EMPTY_MEMORY,
  forgetMemory,
  hasOpenedAll,
  MEMORY_KEY,
  parseMemory,
  recordOpened,
  serializeMemory,
  withOpened,
} from '#/features/discoveries/memory'
import { CARD_STAY_MS, Shelf } from '#/features/listening/shelf'
import { Tracklist } from '#/features/tracklist/tracklist'

import { renderAt } from '../helpers/render'

/** What the browser has stored, as the site would read it on the next visit. */
function stored() {
  return parseMemory(localStorage.getItem(MEMORY_KEY))
}

/** Lets a timer of `ms` milliseconds run, with React watching. */
async function wait(ms: number): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, ms)
    })
  })
}

describe('memory', () => {
  test('a memory of another version, or an oversized one, is not read', () => {
    const written = serializeMemory({ opened: ['twilight-zone'] })

    expect(parseMemory(written)).toEqual({ opened: ['twilight-zone'] })
    expect(parseMemory(written.replace('"v":1', '"v":2'))).toEqual(EMPTY_MEMORY)
    expect(parseMemory('{"opened":["twilight-zone"]}')).toEqual(EMPTY_MEMORY)
    expect(parseMemory(`{"v":1,"pad":"${'x'.repeat(5000)}"}`)).toEqual(EMPTY_MEMORY)
  })

  test('whatever is stored and does not fit is dropped, not trusted', () => {
    expect(parseMemory(null)).toEqual(EMPTY_MEMORY)
    expect(parseMemory('not json')).toEqual(EMPTY_MEMORY)
    expect(parseMemory('[1, 2]')).toEqual(EMPTY_MEMORY)
    expect(parseMemory('{"v":1,"opened":["a",4,"<b>","A B"]}')).toEqual({ opened: ['a'] })
    expect(parseMemory('{"v":1,"opened":"all"}')).toEqual(EMPTY_MEMORY)
  })

  test('a memory left by the version that counted visits is read, without its counters', () => {
    const old = '{"v":1,"plays":6,"last":"2026-12-06","previous":"2026-12-01","opened":["a"]}'

    expect(parseMemory(old)).toEqual({ opened: ['a'] })
    // Nothing but the opened records is ever written back.
    expect(serializeMemory(parseMemory(old))).toBe('{"v":1,"opened":["a"]}')
  })

  test('a record is remembered once', () => {
    const once = withOpened(EMPTY_MEMORY, 'a')

    expect(once.opened).toEqual(['a'])
    expect(withOpened(once, 'a')).toBe(once)
    expect(hasOpenedAll(once, ['a'])).toBe(true)
    expect(hasOpenedAll(once, ['a', 'b'])).toBe(false)
  })

  test('opening a record is written to storage and survives a new page', () => {
    recordOpened('twilight-zone')
    forgetMemory()

    expect(stored().opened).toEqual(['twilight-zone'])
  })
})

describe('stamp card and hidden track', () => {
  test('the card starts empty and the hidden track is not in the page', async () => {
    const { container } = await renderAt('/', <Shelf />)
    const card = screen.getByRole('complementary', { name: 'Carte à tampons' })

    expect(card).toHaveTextContent('0 sur 4.')
    expect(container.querySelectorAll('.stamp[data-stamped]')).toHaveLength(0)
    expect(container.textContent).not.toContain(promoRelease?.title ?? 'missing')
    expect(screen.getAllByRole('button')).toHaveLength(shelfReleases.length)
  })

  test('a full card says so, leaves, and the hidden track takes its place', async () => {
    const { container } = await renderAt('/en', <Shelf />)
    const card = screen.getByRole('complementary', { name: 'Stamp card' })

    const [first, ...others] = screen.getAllByRole('button')
    if (first === undefined) throw new Error('no record on the shelf')
    fireEvent.click(first)
    expect(card).toHaveTextContent('1 of 4.')
    expect(container.querySelectorAll('.stamp[data-stamped]')).toHaveLength(1)
    expect(card).not.toHaveAttribute('data-leaving')

    for (const record of others) fireEvent.click(record)
    expect(card).toHaveTextContent(`4 of 4. ${en.discoveries.card.complete}`)
    expect(card).toHaveAttribute('data-leaving')
    // Not both at once: the track waits for the card to have gone.
    expect(screen.queryByRole('button', { name: /In Love With Myself/u })).toBeNull()

    await wait(CARD_STAY_MS + 1100)

    expect(screen.queryByRole('complementary', { name: 'Stamp card' })).toBeNull()
    const hidden = screen.getByRole('button', { name: /In Love With Myself/u })
    expect(hidden).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('heading', { name: 'Hidden track' })).toBeInTheDocument()
    expect(container.querySelector('[data-promo] .obi-promo')).toHaveTextContent('見本盤')
    // Three artists do not fit a paper band: it names the record only, and nothing is cut.
    expect(container.querySelector('[data-promo] .obi')).not.toHaveTextContent('Meller')
    expect(container.querySelector('[data-promo] .cd-print')).toHaveTextContent(
      promoRelease?.artist ?? 'missing',
    )
  })

  test('a returning visitor who filled the card finds the track, and no card', async () => {
    for (const release of shelfReleases) recordOpened(release.slug)
    forgetMemory()
    await renderAt('/', <Shelf />)

    expect(screen.queryByRole('complementary', { name: 'Carte à tampons' })).toBeNull()
    expect(screen.getByRole('heading', { name: 'In Love With Myself' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /In Love With Myself/u })).toHaveAttribute(
      'href',
      expect.stringContaining(String(promoRelease?.appleId)),
    )
  })

  test('the hidden track is the only one of its kind', () => {
    expect(releases.filter((release) => release.group === 'promo')).toHaveLength(1)
    expect(shelfReleases).toHaveLength(releases.length - 1)
  })
})

describe('what is known about each release', () => {
  test('every release has its label, its day of release and a fact in both languages', () => {
    for (const release of releases) {
      expect(release.label.length).toBeGreaterThan(0)
      expect(release.released).toMatch(/^\d{4}-\d{2}-\d{2}$/u)
      expect(release.released.startsWith(String(release.year))).toBe(true)
      // A fact names its label: it is about the release, not a slogan.
      expect(release.fact.fr).toContain(release.label)
      expect(release.fact.en).toContain(release.label)
      expect(release.fact.fr).toContain(String(release.year))
    }
  })

  test('the disc carries the label and the date, and the details say it in full', async () => {
    const { container } = await renderAt('/en', <Shelf />)
    const etchings = [...container.querySelectorAll('.object-body .etching')]

    expect(etchings.map((etching) => etching.textContent)).toEqual(shelfReleases.map(etchingOf))
    expect(etchingOf({ label: 'londog', released: '2022-10-26' })).toBe('LONDOG 2022-10-26')
    for (const release of shelfReleases) {
      expect(screen.getByText(release.fact.en)).toBeInTheDocument()
    }
  })
})

describe('one site on both sides', () => {
  test('the cover has one sentence, whatever the side', async () => {
    const { container } = await renderAt('/', <Cover />)

    expect(container).toHaveTextContent(fr.home.statement)
    expect(container.querySelector('.side-b-only')).toBeNull()
    expect(Object.keys(fr.home)).not.toContain('statementB')
  })

  test('the other projects are listed under the catalogue, as text and not as links', async () => {
    const { container } = await renderAt('/en', <Tracklist />)
    const heading = screen.getByRole('heading', { name: 'Other projects' })
    const rows = [...container.querySelectorAll('[data-other-projects] li')]

    expect(heading.parentElement).not.toHaveClass('side-b-only')
    expect(rows).toHaveLength(otherProjects.length)
    expect(container.querySelectorAll('[data-other-projects] a')).toHaveLength(0)
    expect(rows[0]).toHaveTextContent('ODM monitoring')
  })

  test('the contact section is a sentence and a list of links, with nothing to operate', async () => {
    const { container } = await renderAt('/', <SiteFooter />)
    const contact = container.querySelector('section')

    expect(contact?.querySelectorAll('button')).toHaveLength(0)
    expect(contact?.querySelector('.runout')).toBeNull()
    expect(contact).toHaveTextContent(fr.contact.body)
    expect(document.documentElement.dataset['wear']).toBeUndefined()
  })
})
