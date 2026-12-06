/**
 * Dates of the content, written out in the language of the page.
 *
 * Why not `Intl.DateTimeFormat`: the pages are rendered once at build time and again in the
 * browser, and the two must print the same characters or React reports a mismatch. The data a
 * browser ships for dates differs from one version to the next (the space before a year, the
 * abbreviation of a month). Twelve month names per language cannot drift.
 *
 * A date is as precise as its source: a day (`2026-12-03`), a month (`2022-09`) or a year.
 */
import type { Locale, Localized } from './locale'

const MONTHS: Localized<readonly string[]> = {
  fr: [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
}

/** French writes the first of the month "1er"; every other day is a plain number. */
function dayOf(day: number, locale: Locale): string {
  return locale === 'fr' && day === 1 ? '1er' : String(day)
}

/**
 * `2026-12-03` gives "3 décembre 2026" or "3 December 2026", `2022-09` gives "septembre 2022",
 * and `2030` stays "2030". Anything else is returned as it is, so a typo shows on the page
 * instead of hiding behind "Invalid Date".
 */
export function formatDate(date: string, locale: Locale): string {
  const [year, month, day] = date.split('-')
  const name = month === undefined ? undefined : MONTHS[locale][Number(month) - 1]
  if (year === undefined || name === undefined) return date

  return day === undefined ? `${name} ${year}` : `${dayOf(Number(day), locale)} ${name} ${year}`
}
