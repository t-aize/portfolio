import { describe, expect, test } from 'bun:test'

import { render } from '@testing-library/react'

import { cssVars } from '#/lib/css-vars'
import { interpolate, interpolateText } from '#/lib/interpolate'
import { nextIndex } from '#/lib/list-navigation'

describe('interpolate', () => {
  test('fills placeholders with text', () => {
    expect(interpolateText('Piste {number} sur {total}', { number: '02', total: '05' })).toBe(
      'Piste 02 sur 05',
    )
  })

  test('fills placeholders with elements, keeping the text around them', () => {
    const { container } = render(<p>{interpolate('Side A ({sideA}).', { sideA: <b>A</b> })}</p>)
    expect(container.querySelector('p')).toHaveTextContent('Side A (A).')
    expect(container.querySelector('b')).toHaveTextContent('A')
  })
})

describe('nextIndex', () => {
  test('arrows and j / k step through the list', () => {
    expect(nextIndex('ArrowDown', 0, 5)).toBe(1)
    expect(nextIndex('j', 1, 5)).toBe(2)
    expect(nextIndex('ArrowUp', 2, 5)).toBe(1)
    expect(nextIndex('k', 1, 5)).toBe(0)
  })

  test('Home and End jump to the ends', () => {
    expect(nextIndex('Home', 3, 5)).toBe(0)
    expect(nextIndex('End', 1, 5)).toBe(4)
  })

  test('any other key, or an empty list, moves nothing', () => {
    expect(nextIndex('Enter', 1, 5)).toBeUndefined()
    expect(nextIndex('ArrowDown', 0, 0)).toBeUndefined()
  })
})

describe('cssVars', () => {
  test('returns the custom properties as an inline style', () => {
    const { container } = render(<span style={cssVars({ '--word-index': 3 })} />)
    expect(container.querySelector('span')?.style.getPropertyValue('--word-index')).toBe('3')
  })
})
