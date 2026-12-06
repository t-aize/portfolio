/**
 * Reads the design tokens straight from the stylesheet.
 *
 * Colours, the tempo and the easing curves live in CSS, where the browser needs them. Tests
 * parse that file instead of duplicating its values, so a token changed in the stylesheet is
 * checked as it will ship.
 */
import path from 'node:path'

const TOKENS_FILE = path.resolve(import.meta.dir, '../../src/design/tokens.css')

export async function readTokens(): Promise<string> {
  return Bun.file(TOKENS_FILE).text()
}

/** The custom properties declared in the first rule that starts with `selector {`. */
export function declarations(css: string, selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) throw new Error(`No rule for ${selector}`)
  const body = css.slice(start, css.indexOf('}', start))
  const found: Record<string, string> = {}
  for (const [, name, value] of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    if (name !== undefined && value !== undefined) found[name] = value.trim()
  }
  return found
}
