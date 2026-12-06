import { describe, expect, test } from 'bun:test'

import { follow } from '#/motion/follow'

describe('follow', () => {
  test('covers half of the distance in one half-life', () => {
    expect(follow(0, 100, 90, 90)).toBeCloseTo(50)
    expect(follow(0, 100, 180, 90)).toBeCloseTo(75)
  })

  test('does not depend on how the time is cut into frames', () => {
    const oneFrame = follow(0, 100, 32, 90)
    const twoFrames = follow(follow(0, 100, 16, 90), 100, 16, 90)
    expect(twoFrames).toBeCloseTo(oneFrame)
  })

  test('stays put when no time has passed, and never overshoots', () => {
    expect(follow(10, 100, 0, 90)).toBe(10)
    expect(follow(10, 100, 100_000, 90)).toBeCloseTo(100)
  })
})
