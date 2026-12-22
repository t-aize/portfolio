/**
 * The button that flips the record between its A side (light) and its B side (dark).
 *
 * A面 and B面 are what the two sides of a single or an LP are called in Japan. The theme of the
 * site follows the system by default; pressing this button is the visitor choosing a side, and
 * that choice is remembered.
 *
 * Both names are always rendered, stacked, and the stylesheet highlights the current one
 * (`side-b:`), so the button is correct in the prerendered HTML and at first paint, before
 * hydration. React only supplies the accessible label, which names the action the press will
 * perform.
 */
import { Ja } from '#/components/typography/ja'
import { useTranslation } from '#/hooks/use-locale'

import { flipSide, useSide } from './side-store'

/** One of the two names: full ink when it is the current side, faded otherwise. */
const NAME = 'ease-kyu block transition-opacity duration-(--dur-kyu)'

export function SideFlip() {
  const { t } = useTranslation()
  const side = useSide()
  const label = side === 'a' ? t.a11y.flipToSideB : t.a11y.flipToSideA

  return (
    <button
      type="button"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        flipSide({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
      }}
      aria-label={label}
      title={label}
      className="text-ink flex cursor-pointer flex-col items-center gap-1.5 py-1 text-xs leading-none lg:text-sm"
    >
      <Ja term="sideA" className={`${NAME} side-b:opacity-40`} />
      <span aria-hidden="true" className="bg-ink-soft h-px w-3" />
      <Ja term="sideB" className={`${NAME} side-b:opacity-100 opacity-40`} />
    </button>
  )
}
