import { describe, expect, test } from 'bun:test'

import { render } from '@testing-library/react'

import { SplitText, splitWords } from '#/motion/split-text'

describe('splitWords', () => {
  test('splits on ordinary spaces', () => {
    expect(splitWords('Puis j’apprends.')).toEqual(['Puis', 'j’apprends.'])
  })

  test('keeps a no-break space inside its word: French punctuation is never left alone', () => {
    expect(splitWords('les défendre !')).toEqual(['les', 'défendre !'])
  })

  test('ignores repeated spaces', () => {
    expect(splitWords('a  b')).toEqual(['a', 'b'])
  })
})

describe('<SplitText>', () => {
  test('is read once, whole: the split copy is hidden from assistive technology', () => {
    const { container } = render(<SplitText>calm and calm</SplitText>)
    const [whole, split] = container.querySelectorAll(':scope > span > span')

    expect(whole).toHaveTextContent('calm and calm')
    expect(whole).toHaveClass('sr-only')
    expect(split).toHaveAttribute('aria-hidden', 'true')
  })

  test('gives every word its index, repeated words included', () => {
    const { container } = render(<SplitText>calm and calm</SplitText>)
    const words = [...container.querySelectorAll<HTMLElement>('.split-word')]

    expect(words.map((word) => word.textContent)).toEqual(['calm', 'and', 'calm'])
    expect(words.map((word) => word.style.getPropertyValue('--word-index'))).toEqual([
      '0',
      '1',
      '2',
    ])
  })

  test('keeps real spaces between the words, so copying the sentence works', () => {
    const { container } = render(<SplitText>one two</SplitText>)
    expect(container.querySelector('[aria-hidden]')?.textContent).toBe('one two')
  })
})
