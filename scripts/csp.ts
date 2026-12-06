/**
 * Gives every prerendered page its Content Security Policy. Runs at the end of `bun run build`.
 *
 * The problem: a strict policy forbids inline scripts, and every page of this site has a few.
 * One is ours (the boot script that sets the side of the record before the first paint), the
 * others are written by TanStack Start to hand the router's state to the browser, and their
 * text changes from page to page and from build to build. `'unsafe-inline'` would allow them
 * and everything an attacker could inject with them, which is the one thing a policy is for.
 * A nonce needs a server answering each request, and this site has none.
 *
 * So each page allows its own inline scripts, one by one, by their SHA-256 hash. The hashes
 * are computed here, on the files that will be served, and written into the page as a
 * `<meta http-equiv="Content-Security-Policy">`. Nothing has to be kept in sync by hand, and
 * a script whose text is not exactly one of those the build wrote does not run.
 *
 * Two policies apply to a page, and a resource must pass both:
 * - this one, in the page, for what depends on its content (`PAGE_DIRECTIVES` and the hashes);
 * - the one sent as a header by the host (`HEADER_POLICY`, copied in `vercel.json`), for the
 *   directives a `<meta>` cannot carry, `frame-ancestors` first of all.
 *
 * After writing, the script reads every page again and fails the build if anything in it
 * would be refused by its own policy, or should not be there at all: an inline script without
 * its hash, a `<style>` element, an event handler attribute, a `javascript:` link.
 */
import { createHash } from 'node:crypto'
import path from 'node:path'

/**
 * What a page may load, apart from its inline scripts. Nothing by default, then only what
 * the site uses, all of it from its own origin:
 * - scripts from this site, and no event handler attribute;
 * - the stylesheet from this site. `style` attributes are allowed: the pages carry many (the
 *   position of a word in an animation, the size of a printed name), they cannot load
 *   anything, and hashing attributes would need `'unsafe-hashes'`, which is no better;
 * - images and fonts from this site (`data:` for the small images inlined in the CSS);
 * - no connection at all: the site calls no API and no third party;
 * - no plugin, no form target, no `<base>`.
 */
export const PAGE_DIRECTIVES: readonly string[] = [
  "default-src 'none'",
  "script-src-attr 'none'",
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'none'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
]

/** The part of the policy only a header can carry, plus the directives worth repeating. */
export const HEADER_POLICY =
  "frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests"

/** Inline scripts of a page: every `<script>` without a `src`, with its exact text. */
export function inlineScripts(html: string): string[] {
  const scripts: string[] = []
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/giu)) {
    const [, attributes = '', text = ''] = match
    if (!/\ssrc\s*=/iu.test(attributes) && text !== '') scripts.push(text)
  }
  return scripts
}

/** The source expression that allows one inline script: `'sha256-<digest>'`. */
export function hashSource(script: string): string {
  return `'sha256-${createHash('sha256').update(script, 'utf8').digest('base64')}'`
}

/** The policy of a page, from the hashes of its inline scripts. */
export function pagePolicy(html: string): string {
  const hashes = [...new Set(inlineScripts(html).map(hashSource))]
  const [fallback = '', ...rest] = PAGE_DIRECTIVES
  return [fallback, ["script-src 'self'", ...hashes].join(' '), ...rest].join('; ')
}

const META_START = '<meta http-equiv="Content-Security-Policy" content="'

/**
 * Writes the policy into the page. It goes right after the charset declaration, which must
 * stay within the first bytes of the document, and before the first script it has to allow.
 * A page that already has a policy gets a fresh one: running the script twice is harmless.
 */
export function withPolicy(html: string): string {
  const bare = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/u, '')
  const meta = `${META_START}${pagePolicy(bare)}"/>`
  const charset = /<meta charset="[^"]*"\s*\/?>/iu.exec(bare)
  const firstScript = bare.search(/<script\b/iu)
  if (charset !== null && (firstScript === -1 || charset.index < firstScript)) {
    const at = charset.index + charset[0].length
    return `${bare.slice(0, at)}${meta}${bare.slice(at)}`
  }
  const head = /<head[^>]*>/iu.exec(bare)
  if (head === null) throw new Error('no <head> in the page')
  const at = head.index + head[0].length
  return `${bare.slice(0, at)}${meta}${bare.slice(at)}`
}

/** Everything in a page that its policy would refuse, or that should not be there. */
export function violations(html: string): string[] {
  const found: string[] = []
  const policy = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/u.exec(html)?.[1]
  if (policy === undefined) return ['no policy in the page']

  const firstScript = html.search(/<script\b/iu)
  if (firstScript !== -1 && html.indexOf(META_START) > firstScript) {
    found.push('the policy comes after a script, which it cannot govern')
  }
  for (const script of inlineScripts(html)) {
    if (!policy.includes(hashSource(script)))
      found.push(`inline script without its hash: ${script.slice(0, 60)}`)
  }
  if (policy.replace("style-src-attr 'unsafe-inline'", '').includes("'unsafe-inline'")) {
    found.push("'unsafe-inline' outside style attributes")
  }
  if (/script-src[^;]*'unsafe-(?:inline|eval)'/u.test(policy)) found.push('unsafe script source')
  if (/<style\b/iu.test(html)) found.push('<style> element')
  if (/<[^>]+\son[a-z]+\s*=/iu.test(html.replaceAll(/<script\b[\s\S]*?<\/script>/giu, ''))) {
    found.push('inline event handler')
  }
  if (/(?:href|src)\s*=\s*["']?\s*javascript:/iu.test(html)) found.push('javascript: URL')
  return found
}

if (import.meta.main) {
  const directory = path.resolve(import.meta.dir, '../dist/client')
  let failed = false
  let pages = 0

  for await (const name of new Bun.Glob('**/*.html').scan(directory)) {
    const file = path.join(directory, name)
    const html = withPolicy(await Bun.file(file).text())
    await Bun.write(file, html)
    pages += 1
    for (const violation of violations(html)) {
      failed = true
      console.error(`${name}: ${violation}`)
    }
  }

  if (pages === 0) throw new Error(`no page found in ${directory}: run the build first`)
  if (failed) process.exit(1)
  process.stdout.write(`[csp] ${pages} pages, each with the hashes of its own inline scripts
`)
}
