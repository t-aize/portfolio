/**
 * The Content Security Policy written into each page by `scripts/csp.ts`, and the one the host
 * sends as a header.
 */
import { describe, expect, test } from 'bun:test'
import path from 'node:path'

import {
  hashSource,
  HEADER_POLICY,
  inlineScripts,
  PAGE_DIRECTIVES,
  pagePolicy,
  violations,
  withPolicy,
} from '../../scripts/csp.ts'
import vercel from '../../vercel.json'

const PAGE = [
  '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"/>',
  '<link rel="stylesheet" href="/assets/styles.css"/>',
  '<script>document.documentElement.dataset.side="a"</script>',
  '</head><body><p style="--i:1">Bonjour</p>',
  '<script>window.state={page:1}</script>',
  '<script type="module" src="/assets/index.js"></script>',
  '</body></html>',
].join('')

/** Value of a header sent for every path, from vercel.json. */
function header(name: string): string | undefined {
  const everywhere = vercel.headers.find((rule) => rule.source === '/(.*)')
  return everywhere?.headers.find((entry) => entry.key === name)?.value
}

describe('the policy of a page', () => {
  test('inline scripts are found with their exact text, external ones are left out', () => {
    expect(inlineScripts(PAGE)).toEqual([
      'document.documentElement.dataset.side="a"',
      'window.state={page:1}',
    ])
  })

  test('a hash is the SHA-256 of the script, in base64', () => {
    // The digest of the empty string, known by heart by anyone who has debugged a policy.
    expect(hashSource('')).toBe("'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='")
  })

  test('each inline script is allowed by its hash, and nothing is allowed inline otherwise', () => {
    const policy = pagePolicy(PAGE)

    for (const script of inlineScripts(PAGE)) expect(policy).toContain(hashSource(script))
    expect(policy.startsWith("default-src 'none'; script-src 'self' 'sha256-")).toBe(true)
    expect(policy).not.toMatch(/script-src[^;]*unsafe/u)
    expect(policy).not.toContain('http')
    for (const directive of PAGE_DIRECTIVES) expect(policy).toContain(directive)
  })

  test('it is written after the charset and before the first script', () => {
    const html = withPolicy(PAGE)
    const meta = html.indexOf('http-equiv="Content-Security-Policy"')

    expect(meta).toBeGreaterThan(html.indexOf('charset'))
    expect(meta).toBeLessThan(html.indexOf('<script'))
    expect(violations(html)).toEqual([])
    // Running the build step twice leaves one policy, not two.
    expect(withPolicy(html)).toBe(html)
  })

  test('a page changed after the policy was written is caught', () => {
    const html = withPolicy(PAGE)

    expect(violations(html.replace('page:1', 'page:2'))).toHaveLength(1)
    expect(violations(html.replace('<p style', '<p onclick="steal()" style'))).toEqual([
      'inline event handler',
    ])
    expect(violations(html.replace('</body>', '<style>p{}</style></body>'))).toEqual([
      '<style> element',
    ])
    expect(violations(html.replace('</body>', '<a href="javascript:void 0">x</a></body>'))).toEqual(
      ['javascript: URL'],
    )
    expect(violations(PAGE)).toEqual(['no policy in the page'])
  })
})

describe('the headers of the host', () => {
  test('the header policy is the one the build script documents', () => {
    expect(header('Content-Security-Policy')).toBe(HEADER_POLICY)
    expect(HEADER_POLICY).toContain("frame-ancestors 'none'")
    // No script or default source here: it would refuse the inline scripts the pages allow.
    expect(HEADER_POLICY).not.toMatch(/script-src|default-src/u)
  })

  test('the other security headers are sent for every path', () => {
    expect(header('X-Content-Type-Options')).toBe('nosniff')
    expect(header('X-Frame-Options')).toBe('DENY')
    expect(header('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(header('Cross-Origin-Opener-Policy')).toBe('same-origin')
    expect(header('Strict-Transport-Security')).toMatch(/^max-age=\d{8,}; includeSubDomains$/u)
    expect(header('Permissions-Policy')).toContain('camera=()')
  })
})

describe('the code of the site', () => {
  test('writes HTML into the page in one reviewed place only, and evaluates nothing', async () => {
    const sink =
      /dangerouslySetInnerHTML|\.innerHTML|\.outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function\(/u
    const found: string[] = []
    const directory = path.resolve(import.meta.dir, '../../src')
    for await (const name of new Bun.Glob('**/*.{ts,tsx}').scan(directory)) {
      const lines = (await Bun.file(path.join(directory, name)).text()).split('\n')
      // Comments may name what they forbid.
      if (lines.some((line) => sink.test(line) && !/^\s*(?:\/\/|\*|\/\*)/u.test(line))) {
        found.push(name.split(path.sep).join('/'))
      }
    }

    expect(found).toEqual(['routes/__root.tsx'])
  })
})
