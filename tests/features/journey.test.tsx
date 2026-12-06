/**
 * The sections of the journey: structure, and the keyboard side of each interaction.
 */
import { afterEach, describe, expect, test } from 'bun:test'

import { fireEvent, screen, within } from '@testing-library/react'

import { shelfReleases } from '#/content/listening'
import { projects } from '#/content/projects'
import { Cover } from '#/features/cover/cover'
import { Shelf } from '#/features/listening/shelf'
import { onTracklistPointerLeave } from '#/features/tracklist/pointer'
import { Tracklist } from '#/features/tracklist/tracklist'

import { renderAt } from '../helpers/render'

afterEach(() => {
  delete document.documentElement.dataset['motion']
  onTracklistPointerLeave()
})

describe('<Cover>', () => {
  test('the name is the page heading, and three facts follow as a description list', async () => {
    await renderAt('/', <Cover />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tom B.')
    expect(screen.getAllByRole('term')).toHaveLength(3)
    expect(screen.getAllByRole('definition')).toHaveLength(3)
  })

  test('nothing on it tells the visitor to scroll, and no catalogue number or tempo is shown', async () => {
    const { container } = await renderAt('/', <Cover />)
    const text = container.textContent
    expect(text).not.toMatch(/descend|défil|scroll|TB-d|BPM|♩/i)
  })

  test('every part carries its entry in the arrival, in order', async () => {
    const { container } = await renderAt('/', <Cover />)
    const entries = [...container.querySelectorAll<HTMLElement>('.arrive')].map((part) =>
      Number(part.style.getPropertyValue('--at') || Number.NaN),
    )
    // The name and the introduction take theirs from a class; the facts from their index.
    const facts = entries.filter((entry) => !Number.isNaN(entry))
    expect(facts).toEqual([2.5, 2.75, 3])
    expect(container.querySelector('.cover-sign')).toHaveAttribute('aria-hidden', 'true')
  })

  test('the statement is in the markup as plain text, whatever the motion', async () => {
    await renderAt('/en', <Cover />)
    expect(screen.getByText('I build software, from the web to the desktop.')).toBeInTheDocument()
  })
})

describe('<Tracklist>', () => {
  test('one link per project, named by its title alone', async () => {
    await renderAt('/', <Tracklist />)
    const links = screen.getAllByRole('link')

    expect(links).toHaveLength(projects.length)
    expect(links[0]).toHaveAccessibleName(projects[0]?.title)
    expect(links[0]).toHaveAttribute('href', `/catalogue/${projects[0]?.slug}`)
  })

  test('the arrows and j / k move focus between tracks', async () => {
    await renderAt('/', <Tracklist />)
    const links = screen.getAllByRole('link')
    links[0]?.focus()

    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(links[1] ?? null)

    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'k' })
    expect(document.activeElement).toBe(links[0] ?? null)
  })

  test('under a mouse, the letters near the cursor swell and the tag appears', async () => {
    document.documentElement.dataset['motion'] = 'on'
    const { container } = await renderAt('/', <Tracklist />)
    const letter = container.querySelector<HTMLElement>('[data-letter]')
    const tag = container.querySelector('[data-track-tag]')

    fireEvent.pointerMove(letter ?? container, { pointerType: 'mouse', clientX: 0, clientY: 0 })
    expect(letter?.style.getPropertyValue('--w')).toBe('1.000')
    expect(tag).toHaveAttribute('data-on')

    fireEvent.pointerLeave(container.firstElementChild ?? container, { pointerType: 'mouse' })
    expect(letter?.style.getPropertyValue('--w')).toBe('')
    expect(tag).not.toHaveAttribute('data-on')
  })

  test('reduced motion: the pointer changes nothing', async () => {
    document.documentElement.dataset['motion'] = 'reduced'
    const { container } = await renderAt('/', <Tracklist />)
    const letter = container.querySelector<HTMLElement>('[data-letter]')

    fireEvent.pointerMove(letter ?? container, { pointerType: 'mouse', clientX: 0, clientY: 0 })
    expect(letter?.style.getPropertyValue('--w')).toBe('')
    expect(container.querySelector('[data-track-tag]')).not.toHaveAttribute('data-on')
  })
})

describe('<Shelf>', () => {
  test('every record is a closed disclosure button that controls its details', async () => {
    const { container } = await renderAt('/', <Shelf />)
    const objects = screen.getAllByRole('button')

    expect(objects).toHaveLength(shelfReleases.length)
    for (const object of objects) {
      expect(object).toHaveAttribute('aria-expanded', 'false')
      const details = container.querySelector(`#${object.getAttribute('aria-controls')}`)
      expect(details).not.toBeNull()
    }
  })

  test('pressing a record opens it, Escape closes it', async () => {
    await renderAt('/en', <Shelf />)
    const record = screen.getByRole('button', { name: /TWILIGHT ZONE/ })
    const item = record.closest('li')

    fireEvent.click(record)
    expect(record).toHaveAttribute('aria-expanded', 'true')
    expect(item).toHaveAttribute('data-open')

    fireEvent.keyDown(record, { key: 'Escape' })
    expect(record).toHaveAttribute('aria-expanded', 'false')
    expect(item).not.toHaveAttribute('data-open')
  })

  test('the name of the button says what will happen, by format', async () => {
    await renderAt('/en', <Shelf />)
    expect(
      screen.getByRole('button', { name: /^Slide the record out of its sleeve/ }),
    ).toBeDefined()
    expect(screen.getAllByRole('button', { name: /^Open the case/ })).toHaveLength(3)
  })

  test('each record credits its artwork and links to its release', async () => {
    await renderAt('/en', <Shelf />)
    const item = screen.getByRole('button', { name: /TWILIGHT ZONE/ }).closest('li')
    const details = within(item ?? document.body)

    expect(details.getByText(/Artwork: ℗ 1977/)).toBeInTheDocument()
    expect(details.getByRole('link', { name: /View on Apple Music/ })).toHaveAttribute(
      'href',
      expect.stringContaining('music.apple.com'),
    )
  })

  test('the object itself is decoration: its print is hidden, its names are beside it', async () => {
    const { container } = await renderAt('/en', <Shelf />)
    const bodies = [...container.querySelectorAll('.object-body')]
    expect(bodies).toHaveLength(shelfReleases.length)
    for (const body of bodies) expect(body).toHaveAttribute('aria-hidden', 'true')
    // Each title is still exposed exactly once, by the heading beside the object.
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(shelfReleases.length)
  })

  test('a compact disc has a band, a two-sided disc and a folded note; a vinyl has a card', async () => {
    const { container } = await renderAt('/en', <Shelf />)
    const cd = container.querySelector('[data-format="cd"]')
    const vinyl = container.querySelector('[data-format="vinyl"]')

    expect(cd?.querySelector('.obi')).toHaveTextContent('愛はいつも')
    expect(cd?.querySelector('.obi [lang="ja"]')).not.toBeNull()
    expect(cd?.querySelectorAll('.cd-face')).toHaveLength(2)
    expect(cd?.querySelector('.cd-note-in')).toHaveTextContent(
      shelfReleases[0]?.note.en ?? 'missing',
    )
    expect(vinyl?.querySelector('.lp-card')).toHaveTextContent('The one album I mention by name')
    expect(vinyl?.querySelector('.lp-label')).toHaveTextContent('TWILIGHT ZONE')
  })

  test('a release is described by what it is, not by the object it is drawn as', async () => {
    await renderAt('/en', <Shelf />)
    const item = screen.getByRole('button', { name: /Love Is Always/u }).closest('li')
    const facts = item?.querySelector('p')

    // "Single, 2022" is a fact about the music. "CD" would say Tom owns one: he does not.
    expect(facts).toHaveTextContent('01Single2022')
    expect(item?.textContent).not.toMatch(/\bCD\b|Vinyl/u)
  })

  test('every printed name carries the scale at which it fits its area', async () => {
    const { container } = await renderAt('/en', <Shelf />)
    const prints = [...container.querySelectorAll<HTMLElement>('.object-body .fit')]

    expect(prints.length).toBeGreaterThan(shelfReleases.length * 3)
    for (const print of prints) {
      const scale = Number(print.style.getPropertyValue('--fit'))
      expect(scale).toBeGreaterThanOrEqual(0.6)
      expect(scale).toBeLessThanOrEqual(1)
      expect(Number(print.style.getPropertyValue('--lines'))).toBeGreaterThanOrEqual(1)
    }
  })

  test('the artwork is the only image of an object, and only the favourite wears a sticker', async () => {
    const { container } = await renderAt('/', <Shelf />)
    for (const object of container.querySelectorAll('.object')) {
      expect(object.querySelectorAll('img')).toHaveLength(1)
      const front = object.querySelector('img')?.parentElement
      // The band sits on the hinge, beside the image. The sticker of the favourite is stuck on
      // the plastic, in a corner. Nothing else is laid over the artwork.
      expect(front?.querySelectorAll(':scope > span:not(.obi, .hype-sticker)')).toHaveLength(0)
    }
    const stickers = container.querySelectorAll('.hype-sticker')
    expect(stickers).toHaveLength(shelfReleases.filter((release) => release.favourite).length)
    expect(stickers).toHaveLength(1)
  })

  test('official Japanese titles are marked as Japanese and stay readable', async () => {
    const { container } = await renderAt('/', <Shelf />)
    const japanese = [...container.querySelectorAll('[lang="ja"]:not([aria-hidden])')]
    expect(japanese.map((element) => element.textContent)).toContain('愛はいつも')
  })

  test('covers load lazily and reserve their space', async () => {
    const { container } = await renderAt('/', <Shelf />)
    for (const cover of container.querySelectorAll('img')) {
      expect(cover).toHaveAttribute('loading', 'lazy')
      expect(cover).toHaveAttribute('width')
      expect(cover).toHaveAttribute('height')
    }
  })
})
