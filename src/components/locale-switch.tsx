/**
 * The language switch: one link to the same page in the other language.
 *
 * With two languages a menu would be ceremony. The link shows the code of the language it leads
 * to ("EN" on a French page), which is all the narrow spine has room for; its accessible name is
 * that language's own name ("English"), marked with `lang` so it is pronounced correctly and
 * with `hreflang` so browsers and crawlers know what is behind it.
 *
 * It navigates to the current route (`to="."`) with only the locale param changed, so a visitor
 * reading a project stays on that project.
 */
import { Link } from '@tanstack/react-router'

import { useLocale } from '#/hooks/use-locale'
import { type Locale, localeParams, otherLocale } from '#/lib/locale'

/** Each language's own name for itself. */
const LANGUAGE_NAMES: Readonly<Record<Locale, string>> = { fr: 'Français', en: 'English' }

interface LocaleSwitchProps {
  readonly className?: string | undefined
}

export function LocaleSwitch({ className }: LocaleSwitchProps) {
  const target = otherLocale(useLocale())

  return (
    <Link
      to="."
      params={localeParams(target)}
      lang={target}
      hrefLang={target}
      title={LANGUAGE_NAMES[target]}
      className={className}
    >
      <span aria-hidden="true">{target}</span>
      <span className="sr-only">{LANGUAGE_NAMES[target]}</span>
    </Link>
  )
}
