/**
 * Turning a record with a finger: a sideways drag leans it, lifting the finger settles it, and
 * the click that follows such a drag does not open the record. A tap still does.
 */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

import {
  DRAG_THRESHOLD_PX,
  endsDrag,
  type ObjectPointer,
  onObjectPointerDown,
  onObjectPointerEnd,
  onObjectPointerMove,
} from '#/features/listening/tilt'

const root = document.documentElement

function objectElement(): HTMLElement {
  const element = document.createElement('button')
  element.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 200 })
  element.setPointerCapture = () => undefined
  return element
}

/** The few fields of a pointer event that tilt.ts reads. */
function pointer(
  type: string,
  object: HTMLElement,
  clientX: number,
  pointerType = 'touch',
): ObjectPointer {
  return { type, pointerType, pointerId: 1, clientX, clientY: 100, currentTarget: object }
}

describe('record tilt under a finger', () => {
  beforeEach(() => {
    root.dataset['motion'] = 'on'
  })

  afterEach(() => {
    delete root.dataset['motion']
  })

  test('a tap does not lean the record, and its click opens it', () => {
    const object = objectElement()
    onObjectPointerDown(pointer('pointerdown', object, 100))
    onObjectPointerMove(pointer('pointermove', object, 100 + DRAG_THRESHOLD_PX - 1))
    expect(object.style.getPropertyValue('--ry')).toBe('')

    onObjectPointerEnd(pointer('pointerup', object, 100))
    expect(endsDrag(object)).toBe(false)
  })

  test('a sideways drag leans it, the lift settles it, and the click after it is not a press', () => {
    const object = objectElement()
    onObjectPointerDown(pointer('pointerdown', object, 100))
    onObjectPointerMove(pointer('pointermove', object, 180))
    expect(Number.parseFloat(object.style.getPropertyValue('--ry'))).toBeGreaterThan(0)

    onObjectPointerEnd(pointer('pointerup', object, 180))
    expect(object.style.getPropertyValue('--ry')).toBe('')
    expect(endsDrag(object)).toBe(true)
    // Only that one click: the next is a press again.
    expect(endsDrag(object)).toBe(false)
  })

  test('a drag that turns into a scroll leaves no stale click guard', () => {
    const object = objectElement()
    onObjectPointerDown(pointer('pointerdown', object, 100))
    onObjectPointerMove(pointer('pointermove', object, 150))
    onObjectPointerEnd(pointer('pointercancel', object, 150))
    expect(object.style.getPropertyValue('--ry')).toBe('')
    expect(endsDrag(object)).toBe(false)
  })

  test('reduced motion: a finger turns nothing', () => {
    root.dataset['motion'] = 'reduced'
    const object = objectElement()
    onObjectPointerDown(pointer('pointerdown', object, 100))
    onObjectPointerMove(pointer('pointermove', object, 180))
    expect(object.style.getPropertyValue('--ry')).toBe('')
  })
})
