/**
 * The PDF files of the CV are committed, not built by the host. These tests are what keeps
 * them honest: the files on disk must be the ones printed from the CV as it is written today.
 */
import { describe, expect, test } from 'bun:test'
import path from 'node:path'

import { cvPdfPath } from '#/content/cv'
import manifest from '#/content/cv-manifest.json'
import { site } from '#/content/site'
import { LOCALES } from '#/lib/locale'

import { cvFingerprint, markupText, pdfPageCount, sheetMarkup } from '../../scripts/cv-pdf'
import { declarations, readTokens } from '../helpers/tokens'

const root = path.resolve(import.meta.dir, '../..')

describe('the committed PDF files', () => {
  test('were printed from the CV as it is today', () => {
    // When this fails: the CV or its stylesheet changed. Run `bun run cv:pdf` and commit.
    expect([manifest.fingerprint, 'run `bun run cv:pdf`']).toEqual([
      cvFingerprint(),
      'run `bun run cv:pdf`',
    ])
  })

  test.each(LOCALES)('%s: a one-page PDF of the recorded size, with its links', async (locale) => {
    const file = Bun.file(path.join(root, 'public', cvPdfPath(locale)))
    const bytes = new Uint8Array(await file.arrayBuffer())
    const text = Buffer.from(bytes).toString('latin1')

    expect(text.startsWith('%PDF-')).toBe(true)
    expect(bytes.byteLength).toBe(manifest.bytes[locale])
    expect(pdfPageCount(bytes)).toBe(1)
    expect(text).toContain(`mailto:${site.email}`)
    expect(text).toContain(site.links.linkedin)
    expect(text).toContain(site.links.github)
    // Real, embedded fonts: none of them drawn letter by letter (see scripts/cv-pdf.ts).
    expect(text).not.toMatch(/\/Subtype\s*\/Type3/u)
    expect(text).toContain('/FontFile2')
  })

  test('a file stays light enough to attach to any e-mail', () => {
    for (const locale of LOCALES) expect(manifest.bytes[locale]).toBeLessThan(200_000)
  })
})

describe('the helpers of the script', () => {
  test('the fingerprint is stable, and is a SHA-256', () => {
    expect(cvFingerprint()).toBe(cvFingerprint())
    expect(cvFingerprint()).toMatch(/^[0-9a-f]{64}$/u)
  })

  test('the text of a piece of markup is what a browser would show', () => {
    expect(markupText('<p class="a">Tom &amp; l&#x27;<b>e-mail</b> &lt;3</p>')).toBe(
      "Tom & l'e-mail <3",
    )
    expect(markupText(sheetMarkup('fr'))).toContain('Tom Bialecki')
    expect(markupText(sheetMarkup('en'))).not.toContain('<')
  })

  test('pages are counted, and the page tree is not one of them', () => {
    const pdf = new TextEncoder().encode(
      '<</Type /Pages /Count 2>> <</Type /Page>> <</Type/Page >>',
    )
    expect(pdfPageCount(pdf)).toBe(2)
  })
})

describe('the stylesheet of the sheet', () => {
  test('carries the colours of side A, copied exactly from the tokens', async () => {
    const tokens = declarations(await readTokens(), ':root')
    const sheet = declarations(
      await Bun.file(path.join(root, 'src/design/cv.css')).text(),
      '.cv-sheet',
    )
    const colours = Object.keys(sheet)

    expect(colours).toContain('--paper')
    expect(colours).toContain('--ink')
    expect(colours).toContain('--accent')
    for (const name of colours) expect([name, sheet[name]]).toEqual([name, tokens[name]])
  })

  test('prints on one page of A4 without margins, and keeps its paper', async () => {
    const css = await Bun.file(path.join(root, 'src/design/cv.css')).text()

    expect(css).toMatch(/@page cv \{\s*size: A4 portrait;\s*margin: 0;/u)
    expect(css).toContain('print-color-adjust: exact')
  })
})
