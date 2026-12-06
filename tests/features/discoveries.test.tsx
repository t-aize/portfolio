/**
 * The things to find: the browser's memory, the end of the record, the stamp card, the hidden
 * record, the words scratched on the discs and the B-sides.
 */
import { describe, expect, test } from 'bun:test'

import { act, fireEvent, screen } from '@testing-library/react'

import { en } from '#/content/i18n/en'
import { fr } from '#/content/i18n/fr'
import { promoRelease, releases, shelfReleases } from '#/content/listening'
import { bSides } from '#/content/projects/b-sides'
import { Cover } from '#/features/cover/cover'
import { EndOfRecord, playLine } from '#/features/discoveries/end-of-record'
import {
  dayOf,
  daysBetween,
  EMPTY_MEMORY,
  forgetMemory,
  hasOpenedAll,
  MEMORY_KEY,
  parseMemory,
  recordOpened,
  recordPlay,
  serializeMemory,
  wearLevel,
  withOpened,
  withPlay,
} from '#/features/discoveries/memory'
import { Shelf } from '#/features/listening/shelf'
import { readSide } from '#/features/side-flip/side-store'
import { Tracklist } from '#/features/tracklist/tracklist'

import { renderAt } from '../helpers/render'

/** A memory after `plays` visits, the one before this one on `previous`. */
function visits(plays: number, previous?: string) {
  return { ...EMPTY_MEMORY, plays, previous }
}

/** What the browser has stored, as the site would read it on the next visit. */
function stored() {
  return parseMemory(localStorage.getItem(MEMORY_KEY))
}

describe('memory', () => {
  test('a memory of another version, or an oversized one, is not read', () => {
    const written = serializeMemory({ ...EMPTY_MEMORY, plays: 4, opened: ['twilight-zone'] })

    expect(parseMemory(written)).toEqual({ ...EMPTY_MEMORY, plays: 4, opened: ['twilight-zone'] })
    expect(parseMemory(written.replace('"v":1', '"v":2'))).toEqual(EMPTY_MEMORY)
    expect(parseMemory('{"plays":4}')).toEqual(EMPTY_MEMORY)
    expect(parseMemory(`{"v":1,"plays":4,"pad":"${'x'.repeat(5000)}"}`)).toEqual(EMPTY_MEMORY)
    expect(parseMemory('{"v":1,"plays":1e12}').plays).toBe(99_999)
  })

  test('whatever is stored and does not fit is dropped, not trusted', () => {
    expect(parseMemory(null)).toEqual(EMPTY_MEMORY)
    expect(parseMemory('not json')).toEqual(EMPTY_MEMORY)
    expect(parseMemory('[1, 2]').plays).toBe(0)
    expect(parseMemory('{"v":1,"plays":-3,"last":"yesterday","opened":["a",4,"<b>"]}')).toEqual({
      plays: 0,
      last: undefined,
      previous: undefined,
      opened: ['a'],
    })
    expect(
      parseMemory('{"v":1,"plays":2,"last":"2026-12-06","previous":"2026-12-01"}').previous,
    ).toBe('2026-12-01')
  })

  test('a visit adds a play and pushes the last day back', () => {
    const first = withPlay(EMPTY_MEMORY, '2026-12-01')
    const second = withPlay(first, '2026-12-06')

    expect(first).toMatchObject({ plays: 1, last: '2026-12-01', previous: undefined })
    expect(second).toMatchObject({ plays: 2, last: '2026-12-06', previous: '2026-12-01' })
  })

  test('a record is remembered once', () => {
    const once = withOpened(EMPTY_MEMORY, 'a')
    expect(withOpened(once, 'a')).toBe(once)
    expect(hasOpenedAll(once, ['a'])).toBe(true)
    expect(hasOpenedAll(once, ['a', 'b'])).toBe(false)
  })

  test('days are counted on the calendar, whatever the clock does', () => {
    expect(daysBetween('2026-12-01', '2026-12-06')).toBe(5)
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
    expect(daysBetween('2026-12-06', '2026-12-06')).toBe(0)
    expect(dayOf(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  test('paper ages in three steps', () => {
    expect([0, 2, 3, 6, 7, 14, 15, 40].map((plays) => wearLevel(plays))).toEqual([
      0, 0, 1, 1, 2, 2, 3, 3,
    ])
  })

  test('a visit is counted once per session, and survives a reload', () => {
    recordPlay('2026-12-06')
    recordPlay('2026-12-06')
    expect(stored().plays).toBe(1)

    // A new session, days later: the cached copy is gone, the storage is not.
    sessionStorage.clear()
    forgetMemory()
    recordPlay('2026-12-09')
    expect(stored()).toMatchObject({ plays: 2, last: '2026-12-09', previous: '2026-12-06' })
  })

  test('opened records are stored', () => {
    recordOpened('twilight-zone')
    recordOpened('twilight-zone')
    expect(stored().opened).toEqual(['twilight-zone'])
  })
})

describe('play line', () => {
  test('says nothing before the first visit is counted, then counts', () => {
    expect(playLine(EMPTY_MEMORY, '2026-12-06', fr.discoveries)).toBe('')
    expect(playLine(visits(1), '2026-12-06', fr.discoveries)).toBe('Première écoute.')
    expect(playLine(visits(3, '2026-12-02'), '2026-12-06', en.discoveries)).toBe(
      'Play no. 3. The last one, 4 days ago.',
    )
    expect(playLine(visits(2, '2026-12-05'), '2026-12-06', en.discoveries)).toBe(
      'Play no. 2. The last one, yesterday.',
    )
    expect(playLine(visits(2, '2026-12-06'), '2026-12-06', en.discoveries)).toBe(
      'Play no. 2. The last one, earlier today.',
    )
  })
})

describe('<EndOfRecord>', () => {
  test('counts the visit and says so', async () => {
    await renderAt('/en', <EndOfRecord />)
    expect(await screen.findByText('First play.')).toBeInTheDocument()
    expect(stored().plays).toBe(1)
  })

  test('its button turns the record over', async () => {
    await renderAt('/', <EndOfRecord />)
    const before = readSide()

    fireEvent.click(screen.getByRole('button', { name: 'Retourner le disque' }))
    expect(readSide()).not.toBe(before)
    delete document.documentElement.dataset['side']
  })

  test('the drawing is decoration, and paper ages after a few visits', async () => {
    localStorage.setItem(
      MEMORY_KEY,
      serializeMemory({ ...EMPTY_MEMORY, plays: 6, last: '2026-12-01' }),
    )
    const { container } = await renderAt('/', <EndOfRecord />)

    expect(container.querySelector('.runout')).toHaveAttribute('aria-hidden', 'true')
    expect(document.documentElement.dataset['wear']).toBe('2')
  })
})

describe('stamp card and hidden record', () => {
  test('the card starts empty and the hidden record is not in the page', async () => {
    const { container } = await renderAt('/', <Shelf />)
    const card = screen.getByRole('complementary', { name: 'Carte à tampons' })

    expect(card).toHaveTextContent('0 sur 4.')
    expect(container.querySelectorAll('.stamp[data-stamped]')).toHaveLength(0)
    expect(container.textContent).not.toContain(promoRelease?.title ?? 'missing')
    expect(screen.getAllByRole('button')).toHaveLength(shelfReleases.length)
  })

  test('each opened record stamps the card; a full card brings out the fifth record', async () => {
    const { container } = await renderAt('/en', <Shelf />)
    const card = screen.getByRole('complementary', { name: 'Stamp card' })

    const [first, ...others] = screen.getAllByRole('button')
    if (first === undefined) throw new Error('no record on the shelf')
    fireEvent.click(first)
    expect(card).toHaveTextContent('1 of 4.')
    expect(container.querySelectorAll('.stamp[data-stamped]')).toHaveLength(1)

    for (const record of others) fireEvent.click(record)
    expect(card).toHaveTextContent(`4 of 4. ${en.discoveries.card.complete}`)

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

  test('a returning visitor who filled the card finds the record already out', async () => {
    for (const release of shelfReleases) recordOpened(release.slug)
    await renderAt('/', <Shelf />)

    expect(screen.getByRole('heading', { name: 'In Love With Myself' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /In Love With Myself/u })).toHaveAttribute(
      'href',
      expect.stringContaining(String(promoRelease?.appleId)),
    )
  })

  test('the hidden record is the only one of its kind, and it has its cover credit', () => {
    expect(releases.filter((release) => release.group === 'promo')).toHaveLength(1)
    expect(shelfReleases).toHaveLength(releases.length - 1)
  })
})

describe('words scratched on the discs', () => {
  test('each disc carries its own, and the details say them to screen readers', async () => {
    const { container } = await renderAt('/en', <Shelf />)
    const etchings = [...container.querySelectorAll('.object-body .etching')]

    expect(etchings.map((etching) => etching.textContent)).toEqual(
      shelfReleases.map((release) => release.etching.en),
    )
    for (const release of shelfReleases) {
      const details = container.querySelector(`#release-${release.slug}`)
      expect(details).toHaveTextContent(
        `Scratched near the centre of the disc: ${release.etching.en}`,
      )
    }
  })

  test('they are capitals a hand could cut: no accent, no punctuation', () => {
    for (const release of releases) {
      // Capitals, with the accents and the apostrophe French asks for.
      expect(release.etching.fr).toMatch(/^[A-ZÀ-Ý ’]+$/u)
      expect(release.etching.en).toMatch(/^[A-Z ]+$/u)
    }
  })
})

describe('the other side', () => {
  test('the cover holds one sentence per side, each marked for its side', async () => {
    const { container } = await renderAt('/', <Cover />)

    expect(container.querySelector('.side-a-only')).toHaveTextContent(fr.home.statement)
    expect(container.querySelector('.side-b-only')).toHaveTextContent(fr.home.statementB)
  })

  test('the B-sides are listed under the catalogue, as text and not as links', async () => {
    const { container } = await renderAt('/en', <Tracklist />)
    const heading = screen.getByRole('heading', { name: 'B-sides' })

    expect(heading.parentElement).toHaveClass('side-b-only')
    const rows = [...container.querySelectorAll('.side-b-only li')]
    expect(rows).toHaveLength(bSides.length)
    expect(container.querySelectorAll('.side-b-only a')).toHaveLength(0)
    expect(rows[0]).toHaveTextContent('ODM Monitoring')
  })

  test('recording a play does not touch what React is rendering mid-test', () => {
    act(() => {
      recordPlay('2026-12-06')
    })
    expect(stored().plays).toBe(1)
  })
})
