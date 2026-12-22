/**
 * The springs of the site.
 *
 * What plays by itself follows the tempo (`design/tempo.ts`): it has a duration and a curve.
 * What answers a hand does not: a sleeve that is thrown or an arm that is moved has a weight,
 * and its movement depends on how fast it was going. Those use Motion, with one of these.
 */
import type { Transition } from 'motion/react'

/** Small things that appear next to the pointer: a bubble, a label. */
export const QUICK = { type: 'spring', stiffness: 520, damping: 34, mass: 0.7 } as const
/** Objects with some weight: a sleeve, the arm of the record player. */
export const HEAVY = { type: 'spring', stiffness: 170, damping: 22, mass: 1 } as const
/** Trailing the pointer. */
export const TRAIL = { stiffness: 380, damping: 36, mass: 0.6 } as const

/** For a visitor who asked for less motion: the same result, at once. */
export const INSTANT = { duration: 0 } as const satisfies Transition
