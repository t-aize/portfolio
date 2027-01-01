/**
 * The sections of the journey: structure, and the keyboard side of each interaction.
 */
import { afterEach, describe, expect, test } from 'bun:test'

import { fireEvent, screen, within } from '@testing-library/react'

import { releases } from '#/content/listening'
import { path } from '#/content/profile'
import { projects } from '#/content/projects'
import { site } from '#/content/site'
import { Cover } from '#/features/cover/cover'
import { ProjectFigure } from '#/features/figures/project-figure'
import { Timeline } from '#/features/liner-notes/timeline'
import { Listening } from '#/features/listening/listening'
import { onTracklistPointerLeave } from '#/features/tracklist/pointer'
import { Tracklist } from '#/features/tracklist/tracklist'

import { renderAt } from '../helpers/render'

afterEach(() => {
  delete document.documentElement.dataset['motion']
  onTracklistPointerLeave()
})

/** Where the link of this name goes. */
const href = (name: RegExp) => screen.getByRole('link', { name }).getAttribute('href')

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
    expect(facts).toEqual([1, 1.125, 1.25])
    expect(container.querySelectorAll('.split-word').length).toBeGreaterThan(5)
  })

  test('the statement is in the markup as plain text, whatever the motion', async () => {
    const { container } = await renderAt('/en', <Cover />)
    expect(container.textContent).toContain('I build software, from the web to the desktop.')
  })

  test('the record is an illustration: what it says is under it, with a real link', async () => {
    const { container } = await renderAt('/', <Cover />)
    expect(container.querySelector('.record')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('link', { name: 'Wyck' })).toHaveAttribute('href', '/projects/wyck')
  })

  test('the projects, the code and the CV are one press away', async () => {
    await renderAt('/en', <Cover />)
    expect(href(/^See the projects$/u)).toBe('#projects')
    expect(href(/^GitHub/u)).toBe(site.links.github)
    expect(href(/^Read the CV$/u)).toBe('/en/cv')
  })

  test('an annotated word opens its note, and Escape closes it', async () => {
    await renderAt('/', <Cover />)
    const word = screen.getByRole('button', { name: 'bureau' })
    expect(screen.queryByRole('note')).toBeNull()

    fireEvent.click(word)
    expect(word).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('note')).toHaveTextContent('Tauri')

    fireEvent.keyDown(word, { key: 'Escape' })
    expect(word).toHaveAttribute('aria-expanded', 'false')
  })
})

/** The links to the pages of the projects, without those to their code. */
const trackLinks = (container: HTMLElement) => [
  ...container.querySelectorAll<HTMLElement>('a[data-track]'),
]

describe('<Tracklist>', () => {
  test('one link per project page, named by its title alone', async () => {
    const { container } = await renderAt('/', <Tracklist />)
    const links = trackLinks(container)

    expect(links).toHaveLength(projects.length)
    expect(links[0]).toHaveAccessibleName(projects[0]?.title)
    expect(links[0]).toHaveAttribute('href', `/projects/${projects[0]?.slug}`)
  })

  test('a public project links to its code, a private one says that it is private', async () => {
    await renderAt('/en', <Tracklist />)
    const open = projects.filter((project) => project.repository !== undefined)
    const code = screen.getAllByRole('link', { name: /^Code of/u })

    expect(code.map((link) => link.getAttribute('href'))).toEqual(
      open.map((project) => project.repository ?? ''),
    )
    expect(screen.getAllByText('Private repository')).toHaveLength(projects.length - open.length)
  })

  test('the arrows and j / k move focus between tracks', async () => {
    const { container } = await renderAt('/', <Tracklist />)
    const links = trackLinks(container)
    links[0]?.focus()

    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(links[1] ?? null)

    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'k' })
    expect(document.activeElement).toBe(links[0] ?? null)
  })

  test('under a mouse, the letters near the cursor swell', async () => {
    document.documentElement.dataset['motion'] = 'on'
    const { container } = await renderAt('/', <Tracklist />)
    const letter = container.querySelector<HTMLElement>('[data-letter]')

    fireEvent.pointerMove(letter ?? container, { pointerType: 'mouse', clientX: 0, clientY: 0 })
    expect(letter?.style.getPropertyValue('--w')).toBe('1.000')

    fireEvent.pointerLeave(container.firstElementChild ?? container, { pointerType: 'mouse' })
    expect(letter?.style.getPropertyValue('--w')).toBe('')
  })

  test('reduced motion: the pointer changes nothing', async () => {
    document.documentElement.dataset['motion'] = 'reduced'
    const { container } = await renderAt('/', <Tracklist />)
    const letter = container.querySelector<HTMLElement>('[data-letter]')

    fireEvent.pointerMove(letter ?? container, { pointerType: 'mouse', clientX: 0, clientY: 0 })
    expect(letter?.style.getPropertyValue('--w')).toBe('')
  })
})

describe('demonstrations', () => {
  test.each(projects.map((project) => project.slug))(
    '%s has one, and says its data is made up',
    async (slug) => {
      const { container } = await renderAt('/en', <ProjectFigure slug={slug} />)
      // The curves of the portfolio are the real ones: its legend must not say otherwise.
      const legend = container.querySelector('figcaption')?.textContent ?? ''
      expect(legend.includes('made-up data')).toBe(slug !== 'portfolio')
    },
  )

  test('Wyck: moving the stop changes the size', async () => {
    const { container } = await renderAt('/en', <ProjectFigure slug="wyck" />)
    const size = () => container.querySelector('figure > p > span:last-child')?.textContent
    const before = size()
    const stop = screen.getByRole('slider', { name: 'Stop' })
    fireEvent.change(stop, { target: { value: String(Number(stop.getAttribute('min')) + 1) } })
    expect(before).toEndWith('the size to buy')
    expect(size()).not.toBe(before)
  })

  test('ODM: it opens on a failure told once, and a switch can be plugged and unplugged', async () => {
    const { container } = await renderAt('/en', <ProjectFigure slug="odm" />)
    const alerts = () => [...container.querySelectorAll('dd')].map((entry) => entry.textContent)
    expect(screen.getByRole('status')).toHaveTextContent('Switch B is down')
    expect(alerts()).toEqual(['5 alerts', '1 alert'])

    fireEvent.click(screen.getByRole('button', { name: 'Switch B plug back in' }))
    expect(screen.getByRole('status')).toHaveTextContent('Everything answers')

    // Nothing is announced before the failure is confirmed.
    fireEvent.click(screen.getByRole('button', { name: 'Switch A unplug' }))
    expect(screen.getByRole('status')).toHaveTextContent('ODM asks again')
    expect(alerts()).toEqual(['nothing to report', 'nothing to report'])
  })
})

describe('the order of All4sport', () => {
  test('the button takes the order from step to step, and starts a new one at the end', async () => {
    const { container } = await renderAt('/', <ProjectFigure slug="all4sport" />)
    const current = () => container.querySelector('[aria-current="step"]')?.textContent
    expect(current()).toContain('Validée')

    for (const name of ['En préparation', 'Expédiée', 'Livrée']) {
      fireEvent.click(screen.getByRole('button', { name: 'Étape suivante' }))
      expect(current()).toContain(name)
    }
    fireEvent.click(screen.getByRole('button', { name: 'Nouvelle commande' }))
    expect(current()).toContain('Transmise')
  })

  test('there is one parcel, on the current step, and it is only a drawing', async () => {
    const { container } = await renderAt('/', <ProjectFigure slug="all4sport" />)
    const parcels = container.querySelectorAll('.cursor-grab')
    expect(parcels).toHaveLength(1)
    expect(parcels[0]?.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(parcels[0]?.closest('li')).toHaveAttribute('aria-current', 'step')
  })
})

describe('<Timeline>', () => {
  test('every moment has its drawing, which is decoration, and its words', async () => {
    const { container } = await renderAt('/', <Timeline />)
    const moments = [...container.querySelectorAll('li')]
    expect(moments).toHaveLength(path.length)
    for (const [index, moment] of moments.entries()) {
      expect(moment.querySelector('.sketch')?.closest('[aria-hidden="true"]')).not.toBeNull()
      expect(moment).toHaveTextContent(path[index]?.title.fr ?? 'missing')
    }
  })

  test('a finger on a moment wakes its drawing up', async () => {
    const { container } = await renderAt('/', <Timeline />)
    const moment = container.querySelector('li')
    if (moment === null) throw new Error('no moment')
    expect(moment).not.toHaveAttribute('data-alive')
    fireEvent.pointerDown(moment, { pointerType: 'touch' })
    expect(moment).toHaveAttribute('data-alive')
  })
})

const button = (name: string) => screen.getByRole('button', { name })

describe('<Listening>', () => {
  test('every release is in the page, one is open, and the pile is decoration', async () => {
    const { container } = await renderAt('/en', <Listening />)
    const items = [...container.querySelectorAll('details')]

    expect(items).toHaveLength(releases.length)
    expect(items.filter((item) => item.open)).toHaveLength(1)
    for (const image of container.querySelectorAll('img')) {
      expect(image.closest('[aria-hidden="true"]')).not.toBeNull()
      expect(image).toHaveAttribute('loading', 'lazy')
      expect(image).toHaveAttribute('width')
      expect(image).toHaveAttribute('height')
    }
  })

  test('each release credits its artwork and links to its page', async () => {
    const { container } = await renderAt('/en', <Listening />)
    for (const item of container.querySelectorAll('details')) {
      expect(item).toHaveTextContent(/Artwork: ℗ \d{4}/u)
      expect(item.querySelector('a')).toHaveAttribute(
        'href',
        expect.stringContaining('music.apple.com'),
      )
    }
  })

  test('the pile is handled from the keyboard too', async () => {
    const { container } = await renderAt('/en', <Listening />)
    const backs = () => container.querySelectorAll('.sleeve-back:not([inert])')

    expect(backs()).toHaveLength(0)
    fireEvent.click(button('Turn over'))
    expect(button('Turn over')).toHaveAttribute('aria-pressed', 'true')
    expect(backs()).toHaveLength(1)
    expect(backs()[0]).toHaveTextContent('4:39')

    // One thing at a time: the disc comes out of a sleeve that is seen from the front.
    fireEvent.click(button('Take the disc out'))
    expect(backs()).toHaveLength(0)
    expect(await screen.findByText(/not a picture/u)).toBeInTheDocument()

    fireEvent.click(button('Take the band off'))
    expect(button('Take the band off')).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(button('Next'))
    expect(container.querySelector('details[open]')).toHaveTextContent('The Bay')
    expect(button('Take the band off')).toHaveAttribute('aria-pressed', 'false')
  })

  test('the back of GENE leads to the single that is on it', async () => {
    const { container } = await renderAt('/en', <Listening />)
    for (let turn = 1; turn < releases.length; turn += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    }
    fireEvent.click(screen.getByRole('button', { name: 'Turn over' }))
    const back = container.querySelector<HTMLElement>('.sleeve-back:not([inert])')
    if (back === null) throw new Error('No back')
    expect(back.querySelectorAll('li')).toHaveLength(13)
    fireEvent.click(within(back).getByRole('button'))
    expect(container.querySelector('details[open]')).toHaveTextContent('Love Is Always')
  })

  test('GENE is the album Tom always comes back to', async () => {
    await renderAt('/', <Listening />)
    const group = screen.getByRole('heading', { name: 'J’y reviens toujours' }).parentElement
    expect(within(group ?? document.body).getByText('GENE')).toBeInTheDocument()
  })
})
