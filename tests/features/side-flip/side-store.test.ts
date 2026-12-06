import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test'

import { SIDE_CHANGE_EVENT, SIDE_STORAGE_KEY } from '#/design/boot-script'
import { flipSide, otherSide, readSide } from '#/features/side-flip/side-store'

const root = document.documentElement

describe('side store', () => {
  beforeEach(() => {
    localStorage.clear()
    root.dataset['side'] = 'a'
    root.dataset['motion'] = 'reduced'
  })

  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition')
    for (const key of ['side', 'motion', 'flip']) delete root.dataset[key]
  })

  test('a record has two sides', () => {
    expect(otherSide('a')).toBe('b')
    expect(otherSide('b')).toBe('a')
  })

  test('anything but an explicit "b" reads as side A', () => {
    delete root.dataset['side']
    expect(readSide()).toBe('a')
  })

  test('flipping changes the side, remembers it and tells subscribers', () => {
    const listener = mock()
    document.addEventListener(SIDE_CHANGE_EVENT, listener)

    flipSide()

    expect(readSide()).toBe('b')
    expect(localStorage.getItem(SIDE_STORAGE_KEY)).toBe('b')
    expect(listener).toHaveBeenCalledTimes(1)
    document.removeEventListener(SIDE_CHANGE_EVENT, listener)
  })

  test('reduced motion: the side changes at once, without a view transition', () => {
    const startViewTransition = mock()
    Object.assign(document, { startViewTransition })

    flipSide()

    expect(startViewTransition).not.toHaveBeenCalled()
    expect(readSide()).toBe('b')
  })

  test('with motion: the change happens inside a view transition marked as a flip', () => {
    root.dataset['motion'] = 'on'
    const startViewTransition = mock((update: () => void) => {
      update()
      return { ready: Promise.resolve(), finished: Promise.resolve() }
    })
    Object.assign(document, { startViewTransition })

    flipSide()

    expect(startViewTransition).toHaveBeenCalledTimes(1)
    expect(root.dataset['flip']).toBe('')
    expect(readSide()).toBe('b')
  })
})
