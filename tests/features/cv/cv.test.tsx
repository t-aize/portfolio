/**
 * The CV: the sheet, its page, and the window that previews it.
 */
import { describe, expect, test } from 'bun:test'

import { fireEvent, render, screen, within } from '@testing-library/react'

import { ContactChannels, profileHandle } from '#/components/contact-channels'
import { SiteFooter } from '#/components/site-footer'
import { type Cv, cv, cvPdfPath, printedUrl } from '#/content/cv'
import { path as background } from '#/content/profile'
import { projects } from '#/content/projects'
import { site } from '#/content/site'
import { CvPreview } from '#/features/cv/cv-preview'
import { CvSheet } from '#/features/cv/cv-sheet'
import { CvPage } from '#/pages/cv'

import { renderAt } from '../../helpers/render'

/** The CV as it would be with the one field a photo needs. */
const withPhoto: Cv = {
  ...cv,
  photo: { src: '/cv/photo.webp', alt: { fr: 'Portrait de Tom', en: 'Portrait of Tom' } },
}

describe('<CvSheet>', () => {
  test('is headed by the full name, then says how to reach Tom', () => {
    const { container } = render(<CvSheet locale="fr" />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tom Bialecki')
    expect(screen.getByRole('link', { name: '06 71 62 31 03' })).toHaveAttribute(
      'href',
      'tel:+33671623103',
    )
    // A city opens nothing: it is printed as text, not as a link.
    expect(container.textContent).toContain('Quarouble')
    expect(screen.queryByRole('link', { name: /Quarouble/u })).toBeNull()
    // A file is also read by machines, in the order of the markup: the name comes first.
    expect(container.textContent?.startsWith(cv.name)).toBe(true)
  })

  test('has the same sections in both languages', () => {
    const french = render(<CvSheet locale="fr" />)
    const frenchHeadings = within(french.container)
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    french.unmount()

    const english = render(<CvSheet locale="en" />)
    const englishHeadings = within(english.container)
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)

    expect(frenchHeadings).toEqual([
      'Expérience',
      'Projets',
      'Formation',
      'Compétences',
      'Et aussi',
    ])
    expect(englishHeadings).toEqual(['Experience', 'Projects', 'Education', 'Skills', 'Also'])
    expect(english.container.querySelector('.cv-sheet')).toHaveAttribute('lang', 'en')
  })

  test('prints every way to reach him as a link whose text is the address', () => {
    render(<CvSheet locale="fr" />)

    expect(screen.getByRole('link', { name: site.email })).toHaveAttribute(
      'href',
      `mailto:${site.email}`,
    )
    expect(
      screen.getByRole('link', { name: 'linkedin.com/in/tom-bialecki-464a65270' }),
    ).toHaveAttribute('href', site.links.linkedin)
    expect(screen.getByRole('link', { name: 'github.com/t-aize' })).toHaveAttribute(
      'href',
      site.links.github,
    )
  })

  test('takes its dates from the background and its projects from the catalogue', () => {
    const { container } = render(<CvSheet locale="en" />)

    for (const entry of cv.experience) {
      const source = background.find((candidate) => candidate.id === entry.id)
      expect(source?.period).toEqual(entry.period)
      expect(container.textContent).toContain(entry.period.en)
    }
    for (const project of cv.projects) {
      const source = projects.find((candidate) => candidate.slug === project.id)
      expect(source?.title).toBe(project.title)
      expect(source?.stack).toEqual(project.stack)
    }
  })

  test('links the foot of the sheet to its own page, in its own language', () => {
    render(<CvSheet locale="en" />)
    expect(screen.getByRole('link', { name: 'thisistom.dev/en/cv' })).toHaveAttribute(
      'href',
      `${site.url}/en/cv`,
    )
  })

  test('without a photo there is no trace of one, not even an empty frame', () => {
    const { container } = render(<CvSheet locale="fr" />)

    expect(cv.photo).toBeUndefined()
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('[data-photo]')).toBeNull()
    expect(container.querySelector('.cv-photo')).toBeNull()
  })

  test('one field is enough to add a photo', () => {
    render(<CvSheet locale="en" content={withPhoto} />)

    expect(screen.getByRole('img', { name: 'Portrait of Tom' })).toHaveAttribute(
      'src',
      '/cv/photo.webp',
    )
    expect(document.querySelector('.cv-head')).toHaveAttribute('data-photo')
  })

  test('the band is decoration, and its Japanese is marked as such', () => {
    const { container } = render(<CvSheet locale="fr" />)
    const band = container.querySelector('.cv-spine')

    expect(band).toHaveAttribute('aria-hidden', 'true')
    expect(band?.querySelector('[lang="ja"]')).not.toBeNull()
  })

  test('a printed address has no scheme, no www and no trailing slash', () => {
    expect(printedUrl('https://www.linkedin.com/in/someone/')).toBe('linkedin.com/in/someone')
    expect(printedUrl('https://thisistom.dev')).toBe('thisistom.dev')
  })
})

describe('<CvPage>', () => {
  test('shows the sheet and offers the PDF of its language', async () => {
    await renderAt('/cv', <CvPage />)
    const download = screen.getByRole('link', { name: 'Télécharger (PDF)' })

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(download).toHaveAttribute('href', '/cv/tom-bialecki-cv-fr.pdf')
    expect(download).toHaveAttribute('download')
  })

  test('in English, the English file', async () => {
    await renderAt('/en/cv', <CvPage />)

    expect(screen.getByRole('link', { name: 'Download (PDF)' })).toHaveAttribute(
      'href',
      cvPdfPath('en'),
    )
    expect(screen.getByText(/English B2/u)).toBeInTheDocument()
  })
})

describe('<CvPreview>', () => {
  test('is a link to the page of the CV, for visitors without JavaScript', async () => {
    await renderAt('/en', <CvPreview />)
    const link = screen.getByRole('link', { name: 'Preview the CV' })

    expect(link).toHaveAttribute('href', '/en/cv')
    expect(link).toHaveAttribute('aria-haspopup', 'dialog')
    expect(link).toHaveTextContent('Preview')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('a click opens a modal window named after what it shows, with the CV in it', async () => {
    await renderAt('/', <CvPreview />)
    fireEvent.click(screen.getByRole('link', { name: 'Prévisualiser le CV' }))

    const dialog = await screen.findByRole('dialog', { name: 'Aperçu du CV' })

    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByRole('heading', { level: 1 })).toHaveTextContent('Tom Bialecki')
    expect(within(dialog).getByRole('link', { name: 'Télécharger (PDF)' })).toHaveAttribute(
      'href',
      '/cv/tom-bialecki-cv-fr.pdf',
    )
    expect(within(dialog).getByRole('link', { name: 'Ouvrir la page' })).toHaveAttribute(
      'href',
      '/cv',
    )
  })

  test('the close button removes the window and gives the focus back to the link', async () => {
    await renderAt('/en', <CvPreview />)
    const link = screen.getByRole('link', { name: 'Preview the CV' })
    fireEvent.click(link)
    const dialog = await screen.findByRole('dialog')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(link)
  })

  test('closing it any other way (Escape) does the same', async () => {
    await renderAt('/', <CvPreview />)
    const link = screen.getByRole('link', { name: 'Prévisualiser le CV' })
    fireEvent.click(link)
    const dialog = await screen.findByRole('dialog')

    // What the browser does on Escape: it closes the dialog, which fires `close`.
    fireEvent(dialog, new Event('close'))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(link)
  })

  test('a click on the dimmed page closes it, a click on the sheet does not', async () => {
    await renderAt('/', <CvPreview />)
    fireEvent.click(screen.getByRole('link', { name: 'Prévisualiser le CV' }))
    const dialog = await screen.findByRole('dialog')

    fireEvent.click(within(dialog).getByRole('heading', { level: 1 }))
    expect(screen.queryByRole('dialog')).not.toBeNull()

    fireEvent.click(dialog.querySelector('.cv-dialog-scroll') ?? dialog)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('a click with a modifier key is left to the browser: it is a link', async () => {
    await renderAt('/', <CvPreview />)
    const link = screen.getByRole('link', { name: 'Prévisualiser le CV' })
    link.addEventListener('click', (event) => {
      // Stops happy-dom from following the link once the component has let the click through.
      event.preventDefault()
    })

    fireEvent.click(link, { ctrlKey: true })

    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('<ContactChannels>', () => {
  test('lists e-mail, LinkedIn, GitHub and the CV, each named in words', async () => {
    const { container } = await renderAt('/', <ContactChannels />)
    const rows = [...container.querySelectorAll('li')].map((row) => row.textContent)

    expect(rows).toHaveLength(4)
    expect(rows[0]).toContain('E-mail')
    expect(rows[1]).toContain('LinkedIn')
    expect(rows[2]).toContain('GitHub')
    expect(rows[3]).toContain('CV')
    for (const mark of container.querySelectorAll('svg')) {
      expect(mark).toHaveAttribute('aria-hidden', 'true')
    }
  })

  test('the address is written in clear and opens the mail client', async () => {
    await renderAt('/en', <ContactChannels />)
    const link = screen.getByRole('link', { name: site.email })

    expect(link).toHaveAttribute('href', `mailto:${site.email}`)
    expect(link).not.toHaveAttribute('target')
  })

  test('the profiles open in a new tab, say so, and are marked as his own', async () => {
    await renderAt('/', <ContactChannels />)
    const linkedin = screen.getByRole('link', {
      name: `${profileHandle(site.links.linkedin)} (nouvel onglet)`,
    })
    const github = screen.getByRole('link', { name: `${site.handle} (nouvel onglet)` })

    expect(linkedin).toHaveAttribute('href', site.links.linkedin)
    expect(github).toHaveAttribute('href', site.links.github)
    for (const link of [linkedin, github]) {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'me noopener noreferrer')
    }
  })

  test('a profile handle is the path of its address', () => {
    expect(profileHandle(site.links.linkedin)).toBe('in/tom-bialecki-464a65270')
    expect(profileHandle(site.links.github)).toBe(site.handle)
  })
})

describe('<SiteFooter>', () => {
  test('leads to the CV from every page, in the language of the page', async () => {
    await renderAt('/en/colophon', <SiteFooter />)
    const navigation = screen.getByRole('navigation', { name: 'Footer' })

    expect(within(navigation).getByRole('link', { name: 'CV' })).toHaveAttribute('href', '/en/cv')
  })
})
