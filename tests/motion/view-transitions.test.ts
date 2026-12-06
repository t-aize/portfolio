import { describe, expect, mock, test } from 'bun:test'

import { installViewTransitionGuard, resolveTransitionTypes } from '#/motion/view-transitions'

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
