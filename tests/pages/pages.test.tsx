/**
 * The pages that live apart from the journey: the technology watch and the legal notice.
 */
import { describe, expect, test } from 'bun:test'

import { screen, within } from '@testing-library/react'

import { site } from '#/content/site'
import { sources } from '#/content/tech-watch'
import { LinerNotes } from '#/features/liner-notes/liner-notes'
import { LegalPage } from '#/pages/legal'
import { TechWatchPage } from '#/pages/tech-watch'

import { renderAt } from '../helpers/render'

describe('<TechWatchPage>', () => {
  test('is laid out as a jury expects: question, method, facts, synthesis, sources', async () => {
    await renderAt('/tech-watch', <TechWatchPage />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Cryptographie post-quantique',
    )
    const parts = screen.getAllByRole('heading', { level: 2 }).map((part) => part.textContent)
    expect(parts).toEqual([
      'Problématique',
      'Méthode',
      'Les normes',
      'Chronologie',
      'Échéances',
      'Synthèse',
      'Ce que j’en retiens',
      'Sources',
    ])
    expect(screen.getByText(/^Mise à jour le \d+ \S+ 2026$/u)).toBeInTheDocument()
  })

  test('every reference in the text leads to a source that is on the page', async () => {
    const { container } = await renderAt('/tech-watch', <TechWatchPage />)
    const references = [...container.querySelectorAll('a[href^="#source-"]')]

    expect(references.length).toBeGreaterThan(30)
    for (const reference of references) {
      const target = container.querySelector(reference.getAttribute('href') ?? '')
      expect(target).not.toBeNull()
      expect(reference).toHaveAccessibleName(/^Source \d+$/u)
    }
  })

  test('every source is listed once, dated, and links out', async () => {
    await renderAt('/en/tech-watch', <TechWatchPage />)
    const list = screen.getByRole('region', { name: 'Sources' })
    const items = within(list).getAllByRole('listitem')
    const links = within(list).getAllByRole('link')

    expect(items).toHaveLength(sources.length)
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      sources.map((source) => source.url),
    )
    for (const [index, source] of sources.entries()) {
      expect(items[index]).toHaveAttribute('id', `source-${index + 1}`)
      expect(items[index]).toHaveTextContent(source.publisher)
    }
  })

  test('dates are machine-readable, and written in the language of the page', async () => {
    const { container } = await renderAt('/en/tech-watch', <TechWatchPage />)
    const published = container.querySelector('time[datetime="2024-08-13"]')

    expect(published).toHaveTextContent('13 August 2024')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Post-quantum cryptography')
  })
})

describe('<LegalPage>', () => {
  test('names the publisher, the host and what happens to personal data', async () => {
    await renderAt('/legal', <LegalPage />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Mentions légales')
    const parts = screen.getAllByRole('heading', { level: 2 }).map((part) => part.textContent)
    expect(parts).toEqual([
      'Éditeur',
      'Contact',
      'Hébergement',
      'Propriété intellectuelle',
      'Données personnelles',
    ])
    expect(screen.getByText(/Vercel Inc\./u)).toBeInTheDocument()
  })

  test('gives an address to write to, names the publisher in full and prints no postal address', async () => {
    const { container } = await renderAt('/en/legal', <LegalPage />)

    expect(screen.getByRole('link', { name: site.email })).toHaveAttribute(
      'href',
      `mailto:${site.email}`,
    )
    expect(container.textContent).toContain('the personal site of Tom Bialecki')
    expect(container.textContent).toContain('does not print his home address')
  })
})

describe('<LinerNotes>', () => {
  test('lists the background and leads to the technology watch', async () => {
    await renderAt('/', <LinerNotes />)

    expect(screen.getByRole('heading', { name: 'Parcours' })).toBeInTheDocument()
    expect(screen.getByText('Nyxo.js, puis Cordbun')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cryptographie post-quantique' })).toHaveAttribute(
      'href',
      '/tech-watch',
    )
  })
})
