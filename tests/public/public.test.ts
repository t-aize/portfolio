/**
 * The files served as they are from `public/`: icons, manifest, social images, and the small
 * text files other programs look for.
 */
import { describe, expect, test } from 'bun:test'
import path from 'node:path'

import { releases } from '#/content/listening'
import { site } from '#/content/site'
import { seo, SOCIAL_IMAGE, socialImagePath } from '#/lib/seo'

const publicDirectory = path.resolve(import.meta.dir, '../../public')

function file(name: string) {
  return Bun.file(path.join(publicDirectory, name))
}

/** Width and height of a PNG, read from its header. */
async function pngSize(name: string): Promise<readonly [number, number]> {
  const view = new DataView(await file(name).arrayBuffer())
  return [view.getUint32(16), view.getUint32(20)]
}

describe('icons', () => {
  test('every size the pages and the manifest name exists, at that size', async () => {
    expect(await pngSize('apple-touch-icon.png')).toEqual([180, 180])
    expect(await pngSize('icon-192.png')).toEqual([192, 192])
    expect(await pngSize('icon-512.png')).toEqual([512, 512])
    expect(await pngSize('icon-maskable-512.png')).toEqual([512, 512])
    expect(await file('favicon.ico').exists()).toBe(true)
  })

  test('the vector icon follows the light or dark preference on its own', async () => {
    const svg = await file('favicon.svg').text()

    expect(svg).toContain('prefers-color-scheme:dark')
    expect(svg).not.toMatch(/<script|href=/u)
  })

  test('the manifest names the site and icons that exist', async () => {
    const manifest = await file('site.webmanifest').text()
    const sources = [...manifest.matchAll(/"src": "([^"]+)"/gu)].map((match) => match[1] ?? '')

    expect(() => void JSON.parse(manifest)).not.toThrow()
    expect(manifest).toContain(`"name": "${site.name}"`)
    expect(manifest).toContain('"lang": "fr"')
    expect(manifest).toMatch(/"theme_color": "#[0-9a-f]{6}"/u)
    expect(manifest).toContain('"purpose": "maskable"')
    expect(sources).toHaveLength(3)
    expect(await Promise.all(sources.map((source) => file(source).exists()))).toEqual([
      true,
      true,
      true,
    ])
  })
})

describe('social images', () => {
  test('there is one per language, at the size the pages announce', async () => {
    const size = [SOCIAL_IMAGE.width, SOCIAL_IMAGE.height] as const

    expect(await pngSize(socialImagePath('fr'))).toEqual(size)
    expect(await pngSize(socialImagePath('en'))).toEqual(size)
  })

  test('they are light enough for the apps that drop a heavy preview', () => {
    expect(file(socialImagePath('fr')).size).toBeLessThan(300_000)
    expect(file(socialImagePath('en')).size).toBeLessThan(300_000)
  })

  test('its address carries the number of the drawing, so that a new one is fetched', () => {
    const { meta } = seo({ locale: 'fr', path: '/', title: 'Tom B.', description: '' })
    const content = `${site.url}/og/fr.png?v=${SOCIAL_IMAGE.version}`

    expect(meta).toContainEqual({ property: 'og:image', content })
    expect(meta).toContainEqual({ name: 'twitter:image', content })
  })
})

describe('text files', () => {
  test('security.txt has the fields RFC 9116 requires, and has not expired', async () => {
    const text = await file('.well-known/security.txt').text()
    const expires = /^Expires: (.+)$/mu.exec(text)?.[1] ?? ''
    const left = Date.parse(expires) - Date.now()

    expect(text).toMatch(/^Contact: https:\/\/github\.com\//mu)
    expect(text).toContain(`Canonical: ${site.url}/.well-known/security.txt`)
    expect(text).toMatch(/^Preferred-Languages: fr, en$/mu)
    // Renew the date when this fails: the RFC asks for less than a year ahead.
    expect(left).toBeGreaterThan(0)
    expect(left).toBeLessThan(366 * 86_400_000)
  })

  test('robots.txt lets everyone in and points at the sitemap', async () => {
    const text = await file('robots.txt').text()

    expect(text).toContain('Allow: /')
    expect(text).toContain(`Sitemap: ${site.url}/sitemap.xml`)
  })

  test('humans.txt is there, and every record has its cover', async () => {
    expect(await file('humans.txt').text()).toContain(site.links.repository)
    const covers = await Promise.all(
      releases.map((release) => file(`covers/${release.slug}.webp`).exists()),
    )
    expect(covers).not.toContain(false)
  })
})
