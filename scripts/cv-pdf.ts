/**
 * Prints the CV to PDF, one file per language. Run with `bun run cv:pdf`.
 *
 * The CV exists once, as a page of the site (`/cv`, `/en/cv`). A recruiter still wants a file
 * to attach and to print, and that file must be the same document, not a second one kept in
 * step by hand. So the files are the pages themselves, printed by a browser:
 *
 *   1. the site is built (`bun run build`, which `cv:pdf` runs first);
 *   2. this script serves `dist/client` on a local port;
 *   3. it starts the Chrome or Edge already installed on the machine, headless, opens each
 *      page as a printer would see it (print styles, one page of A4, no margin), checks it,
 *      and asks for a PDF;
 *   4. it writes `public/cv/tom-bialecki-cv-fr.pdf` and `-en.pdf`, and a manifest.
 *
 * The files are committed. Neither the continuous integration nor the host needs a browser:
 * they only copy `public/`. What keeps a committed file from going stale is the manifest:
 * it records a fingerprint of what was printed (the markup of the sheet in both languages and
 * its stylesheet), and `tests/scripts/cv-pdf.test.ts` computes the same fingerprint from the
 * sources. Change a word of the CV without printing again and the test fails, with the
 * command to run.
 *
 * Why no Puppeteer or Playwright: the job is five commands of the Chrome DevTools Protocol,
 * which is JSON over a WebSocket, and Bun has both. A library would add dozens of packages,
 * or a browser download with an install script, to a project that allows no install script
 * at all (`trustedDependencies` is empty), for something this file does in a page.
 *
 * Typefaces. The site sets its text in variable fonts, and Chromium cannot embed a variable
 * font in a PDF as a font: it draws every letter as a small vector picture instead (a "Type 3"
 * font), which is heavier and which some readers render badly on screen. So for printing
 * only, this script cuts static faces out of the same font files (the weights the sheet uses,
 * the characters it contains), serves them next to the site, and tells the page to use them.
 * The letters and their widths are identical, so the lines break where they break on screen,
 * and the file holds real embedded fonts. Nothing of this is shipped to visitors.
 *
 * What the browser guarantees, and what was checked on the files: the text is real text
 * (selectable, searchable, read by a screen reader: the PDF is tagged), the three typefaces
 * are embedded as subsets, and every link of the sheet is a link in the file.
 *
 * The page is printed with its scripts off: the PDF is the prerendered HTML and its CSS, and
 * cannot depend on what the page does once it runs.
 *
 * The script refuses to write anything if the page it is about to print is not the CV of the
 * sources (a stale build), if the sheet overflows its page, or if the result is not exactly
 * one page.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import subsetFont from 'subset-font'

import { cv, cvPdfPath } from '#/content/cv'
import { CvSheet } from '#/features/cv/cv-sheet'
import { type Locale, LOCALES, localizePath } from '#/lib/locale'

const root = path.resolve(import.meta.dir, '..')

/** The stylesheet of the sheet: with its markup, everything the look of the CV depends on. */
const STYLESHEET = path.join(root, 'src/design/cv.css')

/** Where the fingerprint and the sizes of the printed files are recorded. */
export const MANIFEST = path.join(root, 'src/content/cv-manifest.json')

/** What `src/content/cv-manifest.json` holds. */
export interface CvManifest {
  /** See {@link cvFingerprint}. */
  readonly fingerprint: string
  /** Size of each file in bytes: shown to no one, but a truncated file fails the test. */
  readonly bytes: Readonly<Record<Locale, number>>
}

/** The sheet of a language as static markup: what the page of the CV shows, without a browser. */
export function sheetMarkup(locale: Locale): string {
  return renderToStaticMarkup(createElement(CvSheet, { locale }))
}

/**
 * A fingerprint of what the PDF files are printed from: the markup of the sheet in every
 * language, then its stylesheet. Line endings are normalised, so the same sources give the
 * same fingerprint on every machine.
 *
 * It does not cover the typefaces or the build tools: a new version of a font changes the
 * files a little without changing this value. Printing again after such an upgrade is a
 * matter of judgement, not something a test can decide.
 */
export function cvFingerprint(): string {
  const hash = createHash('sha256')
  for (const locale of LOCALES) hash.update(sheetMarkup(locale))
  hash.update(readFileSync(STYLESHEET, 'utf8').replaceAll('\r\n', '\n'))
  return hash.digest('hex')
}

/** The text of a piece of React's static markup: tags removed, the five escapes undone. */
export function markupText(markup: string): string {
  return markup
    .replaceAll(/<[^>]+>/gu, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&')
}

/** Number of pages of a PDF written by Chromium: its page objects, counted. */
export function pdfPageCount(pdf: Uint8Array): number {
  const text = Buffer.from(pdf).toString('latin1')
  return text.match(/\/Type\s*\/Page(?![a-zA-Z])/gu)?.length ?? 0
}

// ── The browser ────────────────────────────────────────────────────────────────────────────

/** Where a Chromium-based browser usually lives. `CV_BROWSER` names another one. */
const BROWSERS: Readonly<Record<string, readonly string[]>> = {
  win32: [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ],
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ],
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/microsoft-edge',
  ],
}

function findBrowser(): string {
  const asked = process.env['CV_BROWSER']
  const candidates = asked === undefined ? (BROWSERS[process.platform] ?? []) : [asked]
  const found = candidates.find((candidate) => existsSync(candidate))
  if (found === undefined) {
    throw new Error(
      'No Chrome, Edge or Chromium found. Set CV_BROWSER to the path of a Chromium-based browser.',
    )
  }
  return found
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds)
  })
}

/**
 * The browser writes the port of its debugging socket in its profile directory once it is
 * ready. Reading that file is how a client finds it without parsing the browser's logs.
 */
async function debuggerUrl(profile: string, attempt = 0): Promise<string> {
  const file = path.join(profile, 'DevToolsActivePort')
  if (existsSync(file)) {
    const [port, target] = readFileSync(file, 'utf8').trim().split('\n')
    if (port !== undefined && target !== undefined) return `ws://127.0.0.1:${port}${target}`
  }
  if (attempt > 150) throw new Error('The browser did not open its debugging port in time.')
  await delay(100)
  return debuggerUrl(profile, attempt + 1)
}

/** A connection to the browser: commands with their answers, and events to wait for. */
interface Devtools {
  send: (method: string, params?: object, session?: string) => Promise<Record<string, unknown>>
  /** Resolves the next time `method` is reported by `session`. */
  event: (method: string, session: string) => Promise<void>
  close: () => void
}

interface Pending {
  readonly resolve: (result: Record<string, unknown>) => void
  readonly reject: (error: Error) => void
}

/**
 * The Chrome DevTools Protocol, as much of it as printing needs: numbered commands sent as
 * JSON, their answers matched by number, and events delivered by name.
 */
function connect(url: string): Promise<Devtools> {
  const socket = new WebSocket(url)
  const pending = new Map<number, Pending>()
  const awaited = new Map<string, () => void>()
  let last = 0

  socket.addEventListener('message', (event) => {
    const message: unknown = JSON.parse(String(event.data))
    if (!isRecord(message)) return
    const { id, method, result, error, sessionId } = message

    if (typeof id === 'number') {
      const command = pending.get(id)
      pending.delete(id)
      if (isRecord(error)) command?.reject(new Error(String(error['message'])))
      else command?.resolve(isRecord(result) ? result : {})
      return
    }
    if (typeof method === 'string') {
      const key = `${String(sessionId)} ${method}`
      awaited.get(key)?.()
      awaited.delete(key)
    }
  })

  const devtools: Devtools = {
    send: (method, params = {}, session) =>
      new Promise((resolve, reject) => {
        last += 1
        pending.set(last, { resolve, reject })
        socket.send(JSON.stringify({ id: last, method, params, sessionId: session }))
      }),
    event: (method, session) =>
      new Promise((resolve) => {
        awaited.set(`${session} ${method}`, resolve)
      }),
    close: () => {
      socket.close()
    },
  }

  return new Promise((resolve, reject) => {
    socket.addEventListener('open', () => {
      resolve(devtools)
    })
    socket.addEventListener('error', () => {
      reject(new Error(`Could not connect to the browser at ${url}`))
    })
  })
}

// ── Typefaces ──────────────────────────────────────────────────────────────────────────────

/** A variable font of the site, and the weights the sheet sets it in (see design/cv.css). */
interface PrintFamily {
  /** Name of the static faces in the page. Not a name the site uses: it cannot collide. */
  readonly family: string
  /** The family of the site it stands in for, kept as a fallback for a missing glyph. */
  readonly fallback: string
  readonly source: string
  readonly weights: readonly number[]
}

const SERIF: PrintFamily = {
  family: 'Newsreader CV',
  fallback: "'Newsreader Variable', serif",
  source: '@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2',
  weights: [400, 450, 560],
}

const MONO: PrintFamily = {
  family: 'Geist Mono CV',
  fallback: "'Geist Mono Variable', monospace",
  source: '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
  weights: [400],
}

/** A static face, ready to be served: where, and the file. */
interface PrintFace {
  readonly family: string
  readonly weight: number
  readonly url: string
  readonly file: Buffer
}

/** Path under which the script serves the faces. Nothing of the site lives there. */
const FACES_PATH = '/__cv-fonts/'

/**
 * Cuts one static face per weight out of a variable font, holding only the characters of the
 * sheet (and their capitals: the small print is set in uppercase by the stylesheet).
 */
async function staticFaces(family: PrintFamily, characters: string): Promise<PrintFace[]> {
  const source = Buffer.from(
    await Bun.file(path.join(root, 'node_modules', family.source)).arrayBuffer(),
  )
  return Promise.all(
    family.weights.map(async (weight) => ({
      family: family.family,
      weight,
      url: `${FACES_PATH}${family.family.toLowerCase().replaceAll(' ', '-')}-${weight}.woff2`,
      file: await subsetFont(source, characters, {
        targetFormat: 'woff2',
        variationAxes: { wght: weight },
      }),
    })),
  )
}

// ── Printing ───────────────────────────────────────────────────────────────────────────────

/**
 * Runs in the page, once it is laid out for print. It loads the static faces and points the
 * sheet at them, gives the document the title the PDF file will carry, waits for every
 * typeface, then reports: the text of the sheet, how far its content overflows the page if at
 * all, and every pair of family and weight the text is really set in.
 */
function inspection(title: string, faces: readonly PrintFace[]): string {
  const list = faces.map(({ family, weight, url }) => ({ family, weight, url }))
  return `(async () => {
    const sheet = document.querySelector('.cv-sheet')
    const page = document.querySelector('.cv-page')
    if (sheet === null || page === null) return JSON.stringify({ text: '' })
    await Promise.all(${JSON.stringify(list)}.map(async (face) => {
      const loaded = await new FontFace(face.family, 'url(' + face.url + ')', {
        weight: String(face.weight),
      }).load()
      document.fonts.add(loaded)
    }))
    sheet.style.setProperty('font-family', ${JSON.stringify(`'${SERIF.family}', ${SERIF.fallback}`)})
    sheet.style.setProperty('--font-mono', ${JSON.stringify(`'${MONO.family}', ${MONO.fallback}`)})
    document.title = ${JSON.stringify(title)}
    page.getBoundingClientRect()
    await document.fonts.ready
    const used = new Set()
    for (const element of sheet.querySelectorAll('*')) {
      const style = getComputedStyle(element)
      const family = style.fontFamily.split(',')[0].replaceAll(/['"]/g, '').trim()
      used.add(family + ' ' + style.fontWeight)
    }
    return JSON.stringify({
      text: sheet.textContent,
      overflow: Math.max(page.scrollHeight - page.clientHeight, page.scrollWidth - page.clientWidth),
      used: [...used],
    })
  })()`
}

function stringOf(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/** Opens one page of the CV as a printer sees it, checks it, and returns its PDF. */
async function print(
  devtools: Devtools,
  origin: string,
  locale: Locale,
  faces: readonly PrintFace[],
): Promise<Uint8Array> {
  const address = `${origin}${localizePath(locale, '/cv')}`
  const target = await devtools.send('Target.createTarget', { url: 'about:blank' })
  const attached = await devtools.send('Target.attachToTarget', {
    targetId: target['targetId'],
    flatten: true,
  })
  const session = stringOf(attached['sessionId'])

  await devtools.send('Page.enable', {}, session)
  // The page as it is served, before any script: side A, no intro, nothing waiting to move.
  await devtools.send('Emulation.setScriptExecutionDisabled', { value: true }, session)
  await devtools.send('Emulation.setEmulatedMedia', { media: 'print' }, session)
  const loaded = devtools.event('Page.loadEventFired', session)
  await devtools.send('Page.navigate', { url: address }, session)
  await loaded

  const evaluated = await devtools.send(
    'Runtime.evaluate',
    {
      expression: inspection(`${cv.name}, CV`, faces),
      awaitPromise: true,
      returnByValue: true,
    },
    session,
  )
  const result = evaluated['result']
  const report: unknown = JSON.parse(
    stringOf(isRecord(result) ? result['value'] : undefined) || '{}',
  )
  const seen = isRecord(report) ? stringOf(report['text']) : ''
  const overflow =
    isRecord(report) && typeof report['overflow'] === 'number' ? report['overflow'] : 0

  if (seen !== markupText(sheetMarkup(locale))) {
    throw new Error(`${address} is not the CV of the sources: run \`bun run build\` first.`)
  }
  if (overflow > 1) {
    throw new Error(`The ${locale} sheet overflows its page by ${overflow}px: shorten the CV.`)
  }
  // A weight the stylesheet uses and this script has no face for would be faked by the browser.
  const known = new Set(faces.map((face) => `${face.family} ${face.weight}`))
  const families = new Set(faces.map((face) => face.family))
  const used = isRecord(report) && Array.isArray(report['used']) ? report['used'] : []
  const missing = used
    .map((entry) => stringOf(entry))
    .filter((entry) => families.has(entry.replace(/ \d+$/u, '')) && !known.has(entry))
  if (missing.length > 0) {
    throw new Error(`No static face for ${missing.join(', ')}: add the weight to SERIF or MONO.`)
  }

  const printed = await devtools.send(
    'Page.printToPDF',
    {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      generateTaggedPDF: true,
    },
    session,
  )
  const pdf = Buffer.from(stringOf(printed['data']), 'base64')
  if (pdfPageCount(pdf) !== 1) {
    throw new Error(`The ${locale} CV printed on ${pdfPageCount(pdf)} pages instead of one.`)
  }
  return pdf
}

/**
 * A static file server for the built site: `/cv` is `cv/index.html`, as on the host. It also
 * serves the static faces, from memory.
 */
function serve(directory: string, faces: readonly PrintFace[]) {
  return Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch(request) {
      const pathname = decodeURIComponent(new URL(request.url).pathname)
      const face = faces.find((candidate) => candidate.url === pathname)
      if (face !== undefined) {
        return new Response(new Uint8Array(face.file), {
          headers: { 'Content-Type': 'font/woff2' },
        })
      }
      const file = [pathname, path.join(pathname, 'index.html')]
        .map((candidate) => path.join(directory, candidate))
        .find(
          (candidate) =>
            candidate.startsWith(directory) &&
            existsSync(candidate) &&
            statSync(candidate).isFile(),
        )
      return file === undefined
        ? new Response('Not found', { status: 404 })
        : new Response(Bun.file(file))
    },
  })
}

if (import.meta.main) {
  const dist = path.join(root, 'dist/client')
  if (!existsSync(path.join(dist, 'cv/index.html'))) {
    throw new Error('dist/client has no page for the CV: run `bun run build` first.')
  }

  const words = LOCALES.map((locale) => markupText(sheetMarkup(locale))).join('')
  const characters = [...new Set(words + words.toUpperCase())].join('')
  const faces = (
    await Promise.all([staticFaces(SERIF, characters), staticFaces(MONO, characters)])
  ).flat()

  const server = serve(dist, faces)
  const profile = mkdtempSync(path.join(tmpdir(), 'cv-pdf-'))
  const browser = Bun.spawn(
    [
      findBrowser(),
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      'about:blank',
    ],
    { stdout: 'ignore', stderr: 'ignore' },
  )

  try {
    const devtools = await connect(await debuggerUrl(profile))
    const origin = `http://127.0.0.1:${server.port}`
    const files = await Promise.all(
      LOCALES.map(async (locale) => {
        const pdf = await print(devtools, origin, locale, faces)
        await Bun.write(path.join(root, 'public', cvPdfPath(locale)), pdf)
        return [locale, pdf.byteLength] as const
      }),
    )
    await devtools.send('Browser.close').catch(() => ({}))
    devtools.close()

    const [fr, en] = files
    if (fr === undefined || en === undefined) throw new Error('A language was not printed.')
    const manifest: CvManifest = {
      fingerprint: cvFingerprint(),
      bytes: { fr: fr[1], en: en[1] },
    }
    await Bun.write(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)

    for (const [locale, bytes] of files) {
      process.stdout.write(`[cv] public${cvPdfPath(locale)}  ${(bytes / 1024).toFixed(1)} kB\n`)
    }
  } finally {
    browser.kill()
    await browser.exited
    await server.stop(true)
    // The browser may still hold a file of its profile for a moment on Windows: not worth failing.
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    } catch {
      process.stderr.write(`[cv] could not remove ${profile}\n`)
    }
  }
}
