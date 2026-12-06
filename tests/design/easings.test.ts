import { describe, expect, test } from 'bun:test'

import { EASINGS, toCss } from '#/design/easings'

import { readTokens } from '../helpers/tokens'

describe('easings', () => {
  test('a curve is serialised the way CSS writes it', () => {
    expect(toCss([0.16, 1, 0.3, 1])).toBe('cubic-bezier(0.16, 1, 0.3, 1)')
  })

  test('the stylesheet declares the same three curves as the code', async () => {
    const css = await readTokens()
    for (const [name, curve] of Object.entries(EASINGS)) {
      expect(css).toContain(`--ease-${name}: ${toCss(curve)};`)
    }
  })
})
