import { describe, expect, mock, test } from 'bun:test'

import {
  holdTitlesOutOfSight,
  installViewTransitionGuard,
  resolveTransitionTypes,
} from '#/motion/view-transitions'

function change(from: string | undefined, to: string, pathChanged = true) {
  return {
    fromLocation: from === undefined ? undefined : { pathname: from },
    toLocation: { pathname: to },
    pathChanged,
  }
}

describe('resolveTransitionTypes', () => {
  test('no transition on the first load or when only the hash changes', () => {
    expect(resolveTransitionTypes(change(undefined, '/'))).toBe(false)
    expect(resolveTransitionTypes(change('/', '/', false))).toBe(false)
  })

  test('going into a project is "deeper", coming back "shallower"', () => {
    expect(resolveTransitionTypes(change('/', '/catalogue/wyck'))).toEqual(['deeper'])
    expect(resolveTransitionTypes(change('/en/catalogue/wyck', '/en'))).toEqual(['shallower'])
  })

  test('two pages of the same depth are "lateral"', () => {
    expect(resolveTransitionTypes(change('/catalogue/wyck', '/catalogue/cvault'))).toEqual([
      'lateral',
    ])
  })

  test('the same page in the other language is "locale"', () => {
    expect(resolveTransitionTypes(change('/colophon', '/en/colophon'))).toEqual(['locale'])
  })
})

/** A transition whose `ready` rejects, as the browser does when it skips one. */
function skippedTransition() {
  const skipped = Promise.reject(new DOMException('skipped', 'AbortError'))
  const handled = mock(skipped.catch.bind(skipped))
  // The guard must be the one to attach a handler: this spy records whether it did.
  return { ready: { catch: handled }, finished: { catch: mock(() => Promise.resolve()) } }
}

describe('installViewTransitionGuard', () => {
  test('attaches a handler to the promises nobody else holds', () => {
    const transition = skippedTransition()
    const host = { startViewTransition: mock(() => transition) }
    Reflect.apply(installViewTransitionGuard, undefined, [host])

    const result: unknown = Reflect.apply(host.startViewTransition, host, [() => {}])

    expect(result).toBe(transition)
    expect(transition.ready.catch).toHaveBeenCalledTimes(1)
    expect(transition.finished.catch).toHaveBeenCalledTimes(1)
  })

  test('wraps only once, and leaves browsers without the API alone', () => {
    const host = { startViewTransition: mock(() => skippedTransition()) }
    Reflect.apply(installViewTransitionGuard, undefined, [host])
    const wrapped = host.startViewTransition
    Reflect.apply(installViewTransitionGuard, undefined, [host])
    expect(host.startViewTransition).toBe(wrapped)

    const bare = {}
    Reflect.apply(installViewTransitionGuard, undefined, [bare])
    expect(bare).toEqual({})
  })
})

/** A title of the page, at a height of the screen. */
function title(name: string, top: number): HTMLElement {
  const element = document.createElement('span')
  element.className = 'track-title'
  element.style.viewTransitionName = name
  element.getBoundingClientRect = () => new DOMRect(0, top, 200, 80)
  return element
}

describe('holdTitlesOutOfSight', () => {
  test('only the titles on screen travel, and every name comes back', () => {
    const root = document.createElement('div')
    root.append(title('above', -80), title('seen', 400), title('below', 900))
    const names = () =>
      [...root.querySelectorAll('span')].map((element) => element.style.viewTransitionName)

    const release = holdTitlesOutOfSight(root, 900)
    expect(names()).toEqual(['none', 'seen', 'none'])
    release()
    expect(names()).toEqual(['above', 'seen', 'below'])
  })
})
