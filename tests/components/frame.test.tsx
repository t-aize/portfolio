/**
 * The frame of the site, as assistive technology meets it: landmarks, names and states.
 */
import { describe, expect, test } from 'bun:test'

import { screen, within } from '@testing-library/react'

import { ExternalLink } from '#/components/external-link'
import { NotFound } from '#/components/not-found'
import { SkipLink } from '#/components/skip-link'
import { Spine } from '#/components/spine'
import { SideFlip } from '#/features/side-flip/side-flip'

import { renderAt } from '../helpers/render'

describe('<Spine>', () => {
  test('is a navigation landmark listing the five stops of the journey, in order', async () => {
    await renderAt('/', <Spine />)
    const journey = screen.getByRole('navigation', { name: 'Parcours' })
    const stops = within(journey).getAllByRole('link')

    expect(stops.map((stop) => stop.getAttribute('href'))).toEqual([
      '#top',
      '#catalogue',
      '#notes',
      '#listening',
      '#contact',
    ])
    // The number printed on the spine is decoration: the name of a stop is its label alone.
    expect(stops[0]).toHaveAccessibleName('Pochette')
    expect(stops[3]).toHaveAccessibleName('Écoute')
  })

  test('on the home page the stops are in-page anchors', async () => {
    await renderAt('/', <Spine />)
    expect(screen.getByRole('link', { name: 'Écoute' })).toHaveAttribute('href', '#listening')
  })

  test('elsewhere they lead back to the home page, in the current language', async () => {
    await renderAt('/en/colophon', <Spine />)
    expect(screen.getByRole('link', { name: 'Listening' })).toHaveAttribute('href', '/en#listening')
  })

  test('a project page marks the catalogue as its section', async () => {
    await renderAt('/catalogue/wyck', <Spine />)
    expect(screen.getByRole('link', { name: 'Catalogue' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: 'Notes' })).not.toHaveAttribute('aria-current')
  })

  test('in English too, where the home page is the start of every address', async () => {
    await renderAt('/en/catalogue/wyck', <Spine />)
    const journey = screen.getByRole('navigation', { name: 'Journey' })
    const current = within(journey)
      .getAllByRole('link')
      .filter((stop) => stop.hasAttribute('aria-current'))
    expect(current).toHaveLength(1)
  })

  test('names the technology watch, and marks it when it is the current page', async () => {
    await renderAt('/en', <Spine />)
    expect(screen.getByRole('link', { name: 'Tech watch' })).toHaveAttribute('href', '/en/veille')
    expect(screen.getByRole('link', { name: 'Tech watch' })).not.toHaveAttribute('aria-current')

    await renderAt('/veille', <Spine />)
    expect(screen.getAllByRole('link', { name: 'Veille' }).at(-1)).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  test('offers the same page in the other language, named in that language', async () => {
    await renderAt('/catalogue/wyck', <Spine />)
    const link = screen.getByRole('link', { name: 'English' })

    expect(link).toHaveAttribute('href', '/en/catalogue/wyck')
    expect(link).toHaveAttribute('hreflang', 'en')
    expect(link).toHaveAttribute('lang', 'en')
  })
})

describe('<SideFlip>', () => {
  test('is a button whose name says what pressing it will do', async () => {
    await renderAt('/', <SideFlip />)
    expect(
      screen.getByRole('button', { name: /^Retourner le disque.+face B, thème sombre$/ }),
    ).toBeInTheDocument()
  })

  test('hides its Japanese glosses from assistive technology, and marks their language', async () => {
    const { container } = await renderAt('/', <SideFlip />)
    for (const gloss of container.querySelectorAll('[lang="ja"]')) {
      expect(gloss).toHaveAttribute('aria-hidden', 'true')
    }
    expect(container.querySelectorAll('[lang="ja"]')).toHaveLength(2)
  })
})

describe('small parts', () => {
  test('the skip link points at the main region', async () => {
    await renderAt('/', <SkipLink />)
    expect(screen.getByRole('link', { name: 'Aller au contenu' })).toHaveAttribute('href', '#main')
  })

  test('an outbound link opens a new tab, says so, and leaks no referrer', async () => {
    await renderAt('/en', <ExternalLink href="https://example.com">Example</ExternalLink>)
    const link = screen.getByRole('link', { name: 'Example (new tab)' })

    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('the not-found page has a heading and a way back, in the language of the URL', async () => {
    await renderAt('/en/nowhere', <NotFound />)
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the home page' })).toHaveAttribute(
      'href',
      '/en',
    )
  })
})
