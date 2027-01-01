/**
 * The addresses the site had before its paths were all in English. Some are printed on a CV or
 * kept by a search engine, so each one must still lead to its page, in the same language.
 */
import { describe, expect, test } from 'bun:test'

import { projectPath, sitePages } from '#/content/pages'
import { projects } from '#/content/projects'

import vercel from '../../vercel.json'

const paths = new Set(sitePages().map((page) => page.path))

/** Where the host sends an address, or nothing when no redirect matches it. */
function redirected(address: string): string | undefined {
  for (const { source, destination } of vercel.redirects) {
    const match = new RegExp(`^${source.replace(':slug', '([^/]+)')}$`, 'u').exec(address)
    if (match) return destination.replace(':slug', match[1] ?? '')
  }
  return undefined
}

describe('the old addresses', () => {
  const moved: [string, string][] = [
    ['/veille', '/tech-watch'],
    ['/ecoute', '/listening'],
    ['/mentions-legales', '/legal'],
    ...projects.map(({ slug }): [string, string] => [`/catalogue/${slug}`, projectPath(slug)]),
  ]

  test.each(moved)('%s leads to %s, in both languages', (from, to) => {
    expect(redirected(from)).toBe(to)
    expect(redirected(`/en${from}`)).toBe(`/en${to}`)
    expect(paths.has(to)).toBe(true)
    expect(paths.has(`/en${to}`)).toBe(true)
  })

  test('the move is permanent, and hides no page of the site', () => {
    for (const redirect of vercel.redirects) expect(redirect.permanent).toBe(true)
    for (const path of paths) expect(redirected(path)).toBeUndefined()
  })
})
