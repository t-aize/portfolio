import { describe, expect, test } from 'bun:test'

import {
  isLocale,
  localeParams,
  localizePath,
  otherLocale,
  routeLocale,
  splitLocale,
  toLocaleParam,
} from '#/lib/locale'

describe('locale', () => {
  test('recognises the two languages of the site and nothing else', () => {
    expect(isLocale('fr')).toBe(true)
    expect(isLocale('en')).toBe(true)
    expect(isLocale('de')).toBe(false)
    expect(isLocale(undefined)).toBe(false)
  })

  test('French lives at unprefixed URLs, English under /en', () => {
    expect(localizePath('fr', '/')).toBe('/')
    expect(localizePath('en', '/')).toBe('/en')
    expect(localizePath('fr', '/colophon')).toBe('/colophon')
    expect(localizePath('en', '/catalogue/wyck')).toBe('/en/catalogue/wyck')
  })

  test('a pathname splits back into its language and its locale-free path', () => {
    expect(splitLocale('/')).toEqual({ locale: 'fr', path: '/' })
    expect(splitLocale('/en')).toEqual({ locale: 'en', path: '/' })
    expect(splitLocale('/en/colophon')).toEqual({ locale: 'en', path: '/colophon' })
    expect(splitLocale('/catalogue/wyck')).toEqual({ locale: 'fr', path: '/catalogue/wyck' })
  })

  test('localizePath and splitLocale are inverse of each other', () => {
    for (const locale of ['fr', 'en'] as const) {
      for (const path of ['/', '/colophon', '/catalogue/cvault']) {
        expect(splitLocale(localizePath(locale, path))).toEqual({ locale, path })
      }
    }
  })

  test('the default language has no route param', () => {
    expect(toLocaleParam('fr')).toBeUndefined()
    expect(toLocaleParam('en')).toBe('en')
    expect(localeParams('fr')).toEqual({ locale: undefined })
    expect(localeParams('en')).toEqual({ locale: 'en' })
    expect(routeLocale({})).toBe('fr')
    expect(routeLocale({ locale: 'en' })).toBe('en')
  })

  test('each language has exactly one other', () => {
    expect(otherLocale('fr')).toBe('en')
    expect(otherLocale('en')).toBe('fr')
  })
})
