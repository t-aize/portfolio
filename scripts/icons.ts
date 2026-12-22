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
 * The mark is the record of the cover: the disc, vermilion by day and amber by night, the light
 * on its grooves and its label. A few flat shapes, so that it still reads at 16 pixels. The pale
 * band of the track that plays is left out: at that size it turns a record into a target. The
 * larger icons lay the disc on the page, with the arm.
 *
 * The social image is the cover in small: the spine, the name underlined in pencil, and the
 * whole record (`record-svg.ts`), with the projects of the catalogue engraved on it. Run the
 * script again after changing the catalogue.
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
import { projects, trackNumber } from '../src/content/projects/index.ts'
import { site } from '../src/content/site.ts'
import { underlinePath } from '../src/features/annotations/rough.ts'
import { armSvg, DISC_RADIUS, discSvg, lightSvg, type VinylColours } from './record-svg.ts'

const root = path.resolve(import.meta.dir, '..')
const publicDirectory = path.join(root, 'public')

// ── Colours ────────────────────────────────────────────────────────────────────────────────

/** The colours of one side of the site, as the mark and the images use them. */
interface Palette extends VinylColours {
  readonly paper: string
  readonly ground: string
  readonly inkPage: string
  readonly inkSoft: string
  readonly rule: string
  readonly accent: string
  readonly signal: string
  readonly washA: string
  readonly washB: string
  readonly obi: string
}

/**
 * Reads a side's colours from the stylesheets. Each custom property is declared twice, first
 * for side A and then for side B: `occurrence` picks which.
 */
function paletteFrom(css: string, occurrence: 0 | 1): Palette {
  const read = (name: string): string => {
    const matches = [...css.matchAll(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'gu'))]
    const value = matches[occurrence]?.[1]
    if (value === undefined) throw new Error(`--${name} not found in the stylesheets`)
    return value
  }
  return {
    paper: read('paper'),
    ground: read('ground'),
    inkPage: read('ink'),
    inkSoft: read('ink-soft'),
    rule: read('rule'),
    accent: read('accent'),
    signal: read('signal'),
    washA: read('wash-a'),
    washB: read('wash-b'),
    obi: read('obi'),
    vinyl: read('vinyl'),
    deep: read('vinyl-deep'),
    ink: read('vinyl-ink'),
    light: read('vinyl-light'),
    label: read('label'),
    labelInk: read('label-ink'),
  }
}

const stylesheets = await Promise.all(
  ['tokens.css', 'objects.css'].map((name) => Bun.file(path.join(root, 'src/design', name)).text()),
)
const light = paletteFrom(stylesheets.join('\n'), 0)
const dark = paletteFrom(stylesheets.join('\n'), 1)

// ── The mark ───────────────────────────────────────────────────────────────────────────────

/** The parts of the mark. Colours come from classes or attributes. */
type Part = 'vinyl' | 'deep' | 'light' | 'label' | 'labelInk'
const PARTS: readonly Part[] = ['vinyl', 'deep', 'light', 'label', 'labelInk']

/** Where the light of the mark stops, just inside its rim. */
const GLEAM_RADIUS = 14.6

/** A point of that circle, on the 32 unit grid. */
function onRim(degrees: number): string {
  const angle = (degrees * Math.PI) / 180
  const x = 16 + Math.cos(angle) * GLEAM_RADIUS
  const y = 16 + Math.sin(angle) * GLEAM_RADIUS
  return `${x.toFixed(2)} ${y.toFixed(2)}`
}

/** A slice of the disc, from its middle to its rim: the light on the grooves. */
function gleam(from: number, to: number): string {
  return `M16 16L${onRim(from)}A${GLEAM_RADIUS} ${GLEAM_RADIUS} 0 0 1 ${onRim(to)}Z`
}

/**
 * The mark, on a 32 unit grid that it fills. `fine` adds the grooves, which only clutter the
 * smallest size.
 */
function markShapes(fine: boolean, colours: VinylColours | undefined): string {
  const paint = (name: Part, property: 'fill' | 'stroke') =>
    colours === undefined
      ? `class="${property === 'fill' ? name : `${name}-line`}"`
      : `${property}="${colours[name]}"`
  const ring = (radius: number, width: number) =>
    `<circle cx="16" cy="16" r="${radius}" fill="none" stroke-width="${width}" ${paint('deep', 'stroke')}/>`

  return [
    `<circle cx="16" cy="16" r="15.5" ${paint('vinyl', 'fill')}/>`,
    `<path d="${gleam(-68, -32)}${gleam(112, 148)}" opacity="0.34" ${paint('light', 'fill')}/>`,
    fine ? [ring(15.05, 0.9), ring(12.6, 0.45), ring(10.4, 0.45), ring(8.2, 0.45)].join('') : '',
    `<circle cx="16" cy="16" r="${fine ? 5.8 : 6}" ${paint('label', 'fill')}/>`,
    `<circle cx="16" cy="16" r="${fine ? 1.3 : 1.6}" ${paint('labelInk', 'fill')}/>`,
  ].join('')
}

/** The style rules that colour the shapes of the mark. */
function markRules(colours: VinylColours): string {
  return PARTS.map(
    (name) => `.${name}{fill:${colours[name]}}.${name}-line{stroke:${colours[name]}}`,
  ).join('')
}

/** The favicon: one file for both preferences, switched by a media query inside the SVG. */
function faviconSvg(): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">`,
    `<!-- The record of the cover, vermilion by day and amber by night. Written by scripts/icons.ts. -->`,
    `<style>${markRules(light)}@media (prefers-color-scheme:dark){${markRules(dark)}}</style>`,
    markShapes(true, undefined),
    `</svg>`,
    '',
  ].join('\n')
}

/** The mark alone, on nothing, for the small sizes. */
function markSvg(size: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">${markShapes(size > 16, light)}</svg>`
}

interface TileOptions {
  /** Corner radius, on a 32 unit grid. 0 for the shapes a system crops itself. */
  readonly radius: number
  /** Share of the tile the record takes. */
  readonly scale: number
}

/** An icon for a home screen: the record and its arm, on the ground of the page. */
function tileSvg(size: number, { radius, scale }: TileOptions): string {
  // The disc is set a little low and to the left, to leave the arm its corner.
  const offset = 16 * (1 - scale)
  const x = offset - 0.9 * scale
  const y = offset + 0.7 * scale
  // The arm is drawn in the units of the record of the cover: its disc lands on the mark.
  const unit = 15.5 / DISC_RADIUS
  const arm = armSvg({
    ink: light.inkPage,
    base: light.obi,
    signal: light.signal,
    count: 6,
    weight: 1.9,
  })
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">`,
    `<defs><radialGradient id="a" cx="0.9" cy="0" r="1"><stop offset="0" stop-color="${light.washA}"/><stop offset="1" stop-color="${light.washA}" stop-opacity="0"/></radialGradient></defs>`,
    `<rect width="32" height="32" rx="${radius}" fill="${light.paper}"/>`,
    `<rect width="32" height="32" rx="${radius}" fill="url(#a)"/>`,
    `<g transform="translate(${x} ${y}) scale(${scale})">${markShapes(true, light)}`,
    `<g transform="translate(16 16) scale(${unit}) translate(-500 -500)">${arm}</g></g>`,
    `</svg>`,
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

/** Converts a WOFF2 file to OpenType, keeping `text` (at one weight, if it has several), and writes it where resvg can read it. */
async function loadFont(
  source: string,
  text: string,
  directory: string,
  weight?: number,
): Promise<LoadedFont> {
  const bytes = Buffer.from(await Bun.file(path.join(root, source)).arrayBuffer())
  const sfnt = await subsetFont(bytes, text, {
    targetFormat: 'sfnt',
    ...(weight === undefined ? {} : { variationAxes: { wght: weight } }),
  })
  const file = path.join(directory, `${path.basename(source, '.woff2')}.otf`)
  await Bun.write(file, sfnt)
  return { file, family: familyName(sfnt) }
}

function png(svg: string, fontFiles: readonly string[] = []): Buffer {
  const image = new Resvg(svg, { font: { fontFiles: [...fontFiles], loadSystemFonts: false } })
  return image.render().asPng()
}

/**
 * The same picture in 256 colours, half the weight: some apps drop the image of a link
 * past a few hundred kilobytes. The dither keeps the washes smooth.
 */
async function lighter(image: Buffer): Promise<Buffer> {
  return new Bun.Image(image).png({ palette: true, dither: true, compressionLevel: 9 }).buffer()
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
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="760"><stop offset="0" stop-color="${colour}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`
}

/** The spine of the image, where its text starts, and the box of the record. */
const SPINE = 76
const LEFT = 136
const RECORD = { x: 548, y: 15, size: 600 } as const

/** What is engraved on the record: the catalogue. */
const TITLES = projects.map((project, index) => `${trackNumber(index)}  ${project.title}`)

/**
 * The image of a shared link: the cover of the site, in small. A name, what its owner does, the
 * address, and the record. No sentence: an app shows this a few hundred pixels wide, next to
 * the title and the description of the page.
 */
function ogSvg(role: string, fonts: OgFonts): string {
  const host = new URL(site.url).host
  const canvas = `width="${OG_WIDTH}" height="${OG_HEIGHT}"`
  const signature = Array.from(japanese.signature.text)

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" ${canvas} viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">`,
    `<defs>${wash('wash-a', OG_WIDTH, 0, light.washA)}${wash('wash-b', 0, OG_HEIGHT, light.washB)}`,
    `<filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="32"/></filter></defs>`,
    `<rect ${canvas} fill="${light.paper}"/>`,
    `<rect ${canvas} fill="url(#wash-a)"/>`,
    `<rect ${canvas} fill="url(#wash-b)"/>`,

    // The spine, with the signature at its top.
    `<rect width="${SPINE}" height="${OG_HEIGHT}" fill="${light.obi}" opacity="0.7"/>`,
    `<rect x="${SPINE}" width="2" height="${OG_HEIGHT}" fill="${light.rule}"/>`,
    ...signature.map(
      (character, index) =>
        `<text x="${SPINE / 2}" y="${84 + index * 40}" text-anchor="middle" font-family="${fonts.japanese}" font-size="40" fill="${light.accent}" stroke="${light.accent}" stroke-width="0.9">${character}</text>`,
    ),

    // The record.
    `<svg x="${RECORD.x}" y="${RECORD.y}" width="${RECORD.size}" height="${RECORD.size}" viewBox="0 0 1000 1000" overflow="visible">`,
    `<ellipse cx="500" cy="560" rx="430" ry="420" fill="#3c1405" opacity="0.3" filter="url(#shadow)"/>`,
    discSvg({ colours: light, titles: TITLES, font: fonts.text, turn: -14 }),
    ...signature.map(
      (character, index) =>
        `<text x="${446 + index * 108}" y="536" text-anchor="middle" font-family="${fonts.japanese}" font-size="104" fill="${light.labelInk}" stroke="${light.labelInk}" stroke-width="2.4">${character}</text>`,
    ),
    lightSvg(),
    armSvg({
      ink: light.inkPage,
      base: light.obi,
      signal: light.signal,
      count: TITLES.length,
      weight: 1,
    }),
    `</svg>`,

    // The name, underlined in pencil as the words of the site are.
    `<text x="${LEFT - 4}" y="312" font-family="${fonts.text}" font-size="130" letter-spacing="-4" fill="${light.inkPage}">${escapeXml(site.name)}</text>`,
    `<path transform="translate(${LEFT} 208)" d="${underlinePath(350, 128, 7)}" fill="none" stroke="${light.signal}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<text x="${LEFT}" y="408" font-family="${fonts.text}" font-size="48" fill="${light.inkSoft}">${escapeXml(role)}</text>`,
    `<text x="${LEFT}" y="566" font-family="${fonts.mono}" font-size="27" letter-spacing="3" fill="${light.accent}">${escapeXml(host.toUpperCase())}</text>`,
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

await write('favicon.svg', faviconSvg())
await write('favicon.ico', ico([16, 32].map((size) => ({ size, data: png(markSvg(size)) }))))
// iOS rounds the corners itself, and draws black behind anything transparent.
await write('apple-touch-icon.png', png(tileSvg(180, { radius: 0, scale: 0.8 })))
await write('icon-192.png', png(tileSvg(192, { radius: 7, scale: 0.8 })))
await write('icon-512.png', png(tileSvg(512, { radius: 7, scale: 0.8 })))
// A launcher may crop a maskable icon to a circle 80 % of its width: the drawing fits in it.
await write('icon-maskable-512.png', png(tileSvg(512, { radius: 0, scale: 0.57 })))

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
      background_color: light.ground,
      theme_color: light.ground,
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
const serifText = `${site.name}${Object.values(ROLES).join('')}${TITLES.join('')}`
const monoText = new URL(site.url).host.toUpperCase()

const fontDirectory = await mkdtemp(path.join(tmpdir(), 'portfolio-icons-'))
try {
  const text = await loadFont(
    'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2',
    serifText,
    fontDirectory,
    480,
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
    (['fr', 'en'] as const).map(async (locale) =>
      write(`og/${locale}.png`, await lighter(png(ogSvg(ROLES[locale], fonts), files))),
    ),
  )
} finally {
  await rm(fontDirectory, { recursive: true, force: true })
}
