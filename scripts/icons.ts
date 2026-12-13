/**
 * Draws the icons of the site and its social images, and writes them to `public/`.
 *
 * Run with `bun run icons`. Everything it writes is committed, so a build does not depend on
 * it; run it again after changing the mark, a colour token, or the name of the site.
 *
 * Why a script and not files made by hand: the mark exists in nine sizes and shapes, and the
 * social image in two languages. Drawn once here, as SVG text, they cannot drift apart, and
 * their colours are read from `src/design/tokens.css`, not copied.
 *
 * What it writes:
 * - `favicon.svg`: the mark, which follows the light or dark preference of the browser;
 * - `favicon.ico`: 16 and 32 pixels, for the few places that still ask for an .ico;
 * - `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, and
 *   `icon-maskable-512.png`, whose drawing stays inside the safe zone launchers may crop to;
 * - `site.webmanifest`;
 * - `og/fr.png` and `og/en.png`: the 1200 by 630 image shown when a page is shared. After
 *   changing it, raise `SOCIAL_IMAGE.version` in `src/lib/seo.ts`.
 *
 * The mark: the site seen as a record. A sleeve the colour of the paper, the vermilion spine
 * that runs down the left edge of every page, and the disc. Three flat shapes, so that it
 * still reads at 16 pixels.
 *
 * Rasterising is done by `@resvg/resvg-js` (a development dependency: a Rust SVG renderer
 * with prebuilt binaries and no install script). It does not read WOFF2, so the three
 * typefaces of the site are first converted to plain OpenType with `subset-font`, keeping
 * only the characters the images use.
 */
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { Resvg } from '@resvg/resvg-js'
import subsetFont from 'subset-font'

import { fr } from '../src/content/i18n/fr.ts'
import { japanese } from '../src/content/japanese.ts'
import { site } from '../src/content/site.ts'

const root = path.resolve(import.meta.dir, '..')
const publicDirectory = path.join(root, 'public')

// ── Colours ────────────────────────────────────────────────────────────────────────────────

/** The colours of one side of the site, as the mark and the images use them. */
interface Palette {
  readonly paper: string
  readonly surface: string
  readonly ink: string
  readonly inkSoft: string
  readonly rule: string
  readonly washA: string
  readonly washB: string
}

/**
 * Reads a side's colours from the tokens. Each custom property is declared twice in
 * `tokens.css`, first for side A and then for side B: `occurrence` picks which.
 */
function paletteFrom(tokens: string, occurrence: 0 | 1): Palette {
  const read = (name: string): string => {
    const matches = [...tokens.matchAll(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'gu'))]
    const value = matches[occurrence]?.[1]
    if (value === undefined) throw new Error(`tokens.css: --${name} not found`)
    return value
  }
  return {
    paper: read('paper'),
    surface: read('surface'),
    ink: read('ink'),
    inkSoft: read('ink-soft'),
    rule: read('rule'),
    washA: read('wash-a'),
    washB: read('wash-b'),
  }
}

const tokens = await Bun.file(path.join(root, 'src/design/tokens.css')).text()
const light = paletteFrom(tokens, 0)
const dark = paletteFrom(tokens, 1)

/** The ink of the printed matter (the first tint of the records), and its side B match. */
const VERMILION = '#ad3a21'
const AMBER = '#ffb35a'

interface MarkColours {
  readonly sleeve: string
  readonly spine: string
  readonly disc: string
}

/**
 * The colours of the mark on each side. On side B the disc takes the night paper of the site,
 * and the sleeve a lighter shade of it, so that the square still stands out on a dark tab bar.
 */
const MARK_LIGHT: MarkColours = { sleeve: light.paper, spine: VERMILION, disc: light.ink }
const MARK_DARK: MarkColours = { sleeve: '#3a2f42', spine: AMBER, disc: dark.paper }

// ── The mark ───────────────────────────────────────────────────────────────────────────────

interface MarkOptions {
  /** Corner radius of the sleeve, on a 32 unit grid. 0 for the shapes a system crops itself. */
  readonly radius: number
  /** Share of the canvas the drawing takes: 1, or less to stay inside a maskable safe zone. */
  readonly scale: number
  /** Whether to draw the groove, which only clutters the smallest sizes. */
  readonly groove: boolean
}

/** The three shapes of the mark, on a 32 unit grid. Colours come from classes or attributes. */
function markShapes({ radius, groove }: MarkOptions, colours: MarkColours | undefined): string {
  const fill = (name: 'sleeve' | 'spine' | 'disc') =>
    colours === undefined ? `class="${name}"` : `fill="${colours[name]}"`
  const stroke = colours === undefined ? 'class="groove"' : `stroke="${colours.sleeve}"`

  return [
    `<clipPath id="sleeve"><rect width="32" height="32" rx="${radius}"/></clipPath>`,
    `<g clip-path="url(#sleeve)">`,
    `<rect width="32" height="32" ${fill('sleeve')}/>`,
    `<rect width="7" height="32" ${fill('spine')}/>`,
    `<circle cx="20.5" cy="16" r="8.5" ${fill('disc')}/>`,
    groove
      ? `<circle cx="20.5" cy="16" r="5.9" fill="none" ${stroke} stroke-width="0.5" opacity="0.3"/>`
      : '',
    `<circle cx="20.5" cy="16" r="3.2" ${fill('spine')}/>`,
    `<circle cx="20.5" cy="16" r="0.9" ${fill('sleeve')}/>`,
    `</g>`,
  ].join('')
}

/** The style rules that colour the shapes of the mark. */
function markRules(colours: MarkColours): string {
  return `.sleeve{fill:${colours.sleeve}}.spine{fill:${colours.spine}}.disc{fill:${colours.disc}}.groove{stroke:${colours.sleeve}}`
}

/** The favicon: one file for both preferences, switched by a media query inside the SVG. */
function faviconSvg(): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">`,
    `<!-- The site as a record: its sleeve, its spine on the left edge, its disc. Written by scripts/icons.ts. -->`,
    `<style>${markRules(MARK_LIGHT)}@media (prefers-color-scheme:dark){${markRules(MARK_DARK)}}</style>`,
    markShapes({ radius: 7, scale: 1, groove: true }, undefined),
    `</svg>`,
    '',
  ].join('\n')
}

/** The mark as a square image of side A, for the formats that cannot follow a preference. */
function markSvg(size: number, options: MarkOptions): string {
  const offset = (32 * (1 - options.scale)) / 2
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">`,
    options.scale < 1 ? `<rect width="32" height="32" fill="${MARK_LIGHT.sleeve}"/>` : '',
    `<g transform="translate(${offset} ${offset}) scale(${options.scale})">`,
    markShapes(options, MARK_LIGHT),
    `</g></svg>`,
  ].join('')
}

// ── Rasterising ────────────────────────────────────────────────────────────────────────────

/** Family name of an OpenType font, from its `name` table (record 1, Windows platform). */
function familyName(font: Buffer): string {
  const tableCount = font.readUInt16BE(4)
  for (let index = 0; index < tableCount; index += 1) {
    const record = 12 + index * 16
    if (font.toString('latin1', record, record + 4) !== 'name') continue
    const table = font.readUInt32BE(record + 8)
    const count = font.readUInt16BE(table + 2)
    const strings = table + font.readUInt16BE(table + 4)
    for (let entry = 0; entry < count; entry += 1) {
      const at = table + 6 + entry * 12
      if (font.readUInt16BE(at) !== 3 || font.readUInt16BE(at + 6) !== 1) continue
      const start = strings + font.readUInt16BE(at + 10)
      const bytes = font.subarray(start, start + font.readUInt16BE(at + 8))
      // Windows names are UTF-16 big endian: swap to the little endian Node can decode.
      return Buffer.from(bytes).swap16().toString('utf16le')
    }
  }
  throw new Error('font without a family name')
}

interface LoadedFont {
  readonly file: string
  readonly family: string
}

/** Converts a WOFF2 file to OpenType, keeping `text`, and writes it where resvg can read it. */
async function loadFont(source: string, text: string, directory: string): Promise<LoadedFont> {
  const bytes = Buffer.from(await Bun.file(path.join(root, source)).arrayBuffer())
  const sfnt = await subsetFont(bytes, text, { targetFormat: 'sfnt' })
  const file = path.join(directory, `${path.basename(source, '.woff2')}.otf`)
  await Bun.write(file, sfnt)
  return { file, family: familyName(sfnt) }
}

function png(svg: string, fontFiles: readonly string[] = []): Buffer {
  const image = new Resvg(svg, { font: { fontFiles: [...fontFiles], loadSystemFonts: false } })
  return image.render().asPng()
}

/** An .ico file holding PNG images: a 6 byte header, a 16 byte entry per image, the images. */
function ico(images: readonly { readonly size: number; readonly data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + images.length * 16)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  for (const [index, image] of images.entries()) {
    const entry = 6 + index * 16
    header.writeUInt8(image.size, entry)
    header.writeUInt8(image.size, entry + 1)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(image.data.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += image.data.length
  }
  return Buffer.concat([header, ...images.map((image) => image.data)])
}

// ── The social image ───────────────────────────────────────────────────────────────────────

const OG_WIDTH = 1200
const OG_HEIGHT = 630

function escapeXml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

interface OgFonts {
  readonly text: string
  readonly mono: string
  readonly japanese: string
}

/** One tint of the living background, fading out from a corner of the social image. */
function wash(id: string, x: number, y: number, colour: string): string {
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="820"><stop offset="0" stop-color="${colour}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`
}

/**
 * The image of a shared link: a name, the signature, and the small print of the footer under
 * its rule. Nothing else, because an app shows it a few hundred pixels wide, next to the title
 * and the description of the page: a sentence here would be small and said twice.
 *
 * It is set on side B, whose two washes light the corners as the living background does.
 */
function ogSvg(role: string, fonts: OgFonts): string {
  const host = new URL(site.url).host
  const left = 80
  const right = OG_WIDTH - left
  const canvas = `width="${OG_WIDTH}" height="${OG_HEIGHT}"`
  const smallPrint = `y="562" font-family="${fonts.mono}" font-size="30" letter-spacing="3.6" fill="${dark.inkSoft}"`

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" ${canvas} viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">`,
    `<defs>${wash('wash-a', OG_WIDTH, 0, dark.washA)}${wash('wash-b', 0, OG_HEIGHT, dark.washB)}</defs>`,
    `<rect ${canvas} fill="${dark.paper}"/>`,
    `<rect ${canvas} fill="url(#wash-a)"/>`,
    `<rect ${canvas} fill="url(#wash-b)"/>`,
    // The signature, vertical and large as on the cover. The thin stroke stands for the
    // semi-bold the browser makes out of the only weight of the font.
    ...Array.from(
      japanese.signature.text,
      (character, index) =>
        `<text x="1040" y="${236 + index * 200}" text-anchor="middle" font-family="${fonts.japanese}" font-size="216" fill="${AMBER}" stroke="${AMBER}" stroke-width="5">${character}</text>`,
    ),
    `<text x="${left - 6}" y="436" font-family="${fonts.text}" font-size="200" letter-spacing="-6" fill="${dark.ink}">${escapeXml(site.name)}</text>`,
    `<rect x="${left}" y="498" width="${right - left}" height="2" fill="${dark.rule}"/>`,
    `<text x="${left}" ${smallPrint}>${escapeXml(host.toUpperCase())}</text>`,
    `<text x="${right}" text-anchor="end" ${smallPrint}>${escapeXml(role.toUpperCase())}</text>`,
    `</svg>`,
  ].join('')
}

// ── Writing ────────────────────────────────────────────────────────────────────────────────

async function write(name: string, data: string | Buffer): Promise<void> {
  const file = path.join(publicDirectory, name)
  await mkdir(path.dirname(file), { recursive: true })
  await Bun.write(file, data)
  process.stdout.write(`${name.padEnd(26)} ${String(Buffer.byteLength(data)).padStart(7)} bytes
`)
}

const rounded = { radius: 7, scale: 1 } as const

await write('favicon.svg', faviconSvg())
await write(
  'favicon.ico',
  ico(
    [16, 32].map((size) => ({ size, data: png(markSvg(size, { ...rounded, groove: size > 16 })) })),
  ),
)
// iOS rounds the corners itself, and draws black behind anything transparent.
await write('apple-touch-icon.png', png(markSvg(180, { radius: 0, scale: 1, groove: true })))
await write('icon-192.png', png(markSvg(192, { ...rounded, groove: true })))
await write('icon-512.png', png(markSvg(512, { ...rounded, groove: true })))
// A launcher may crop a maskable icon to a circle 80 % of its width: the drawing fits in it.
await write('icon-maskable-512.png', png(markSvg(512, { radius: 3, scale: 0.56, groove: true })))

await write(
  'site.webmanifest',
  `${JSON.stringify(
    {
      name: site.name,
      short_name: site.name,
      description: fr.meta.description,
      lang: 'fr',
      dir: 'ltr',
      start_url: '/',
      scope: '/',
      display: 'browser',
      background_color: light.paper,
      theme_color: light.paper,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  )}\n`,
)

const ROLES = { fr: 'Développeur', en: 'Developer' } as const
const monoText = `${Object.values(ROLES).join('')}${new URL(site.url).host}`.toUpperCase()

const fontDirectory = await mkdtemp(path.join(tmpdir(), 'portfolio-icons-'))
try {
  const text = await loadFont(
    'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2',
    site.name,
    fontDirectory,
  )
  const mono = await loadFont(
    'node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
    monoText,
    fontDirectory,
  )
  const signature = await loadFont(
    'src/design/fonts/shippori-mincho-subset.woff2',
    japanese.signature.text,
    fontDirectory,
  )
  const fonts = { text: text.family, mono: mono.family, japanese: signature.family }
  const files = [text.file, mono.file, signature.file]

  await Promise.all(
    (['fr', 'en'] as const).map((locale) =>
      write(`og/${locale}.png`, png(ogSvg(ROLES[locale], fonts), files)),
    ),
  )
} finally {
  await rm(fontDirectory, { recursive: true, force: true })
}
