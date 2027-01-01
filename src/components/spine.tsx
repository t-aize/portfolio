/**
 * The spine: the only fixed element of the site, and its navigation.
 *
 * It comes from the obi (帯), the strip of paper folded around the left edge of a Japanese
 * record sleeve. The site has no header and no menu; it has this narrow band, which does what
 * the spine of a record does on a shelf: it says whose it is, and here also where you are.
 *
 * It is quiet on purpose. The band is paper of the page's own stock, a shade deeper and partly
 * see-through, so the living background carries on behind it; a hairline separates it from the
 * page. The only colour on it is the accent: the signature, the notch of the current stop and
 * the line of progress. A band in full colour was tried first and it outweighed the page.
 *
 * Top to bottom:
 * - the signature, which leads back to the cover;
 * - the stops of the journey, numbered like tracks. The current one is marked while the page
 *   scrolls, and a line along the edge fills as the page is read (CSS, scroll-driven). The names
 *   of the stops slide out together when the band is pointed at, and one by one with the
 *   keyboard; the same numbers are printed in front of the section headings;
 * - the technology watch, written along the band like a title on a spine, then the language
 *   and the side of the record.
 *
 * On the home page the stops are plain in-page anchors, so the browser handles the jump and the
 * focus, and the page glides to the section. Elsewhere they are router links to the home page
 * and its hash.
 */
import { Link, useLocation } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { site } from '#/content/site'
import { SideFlip } from '#/features/side-flip/side-flip'
import { useActiveSection } from '#/hooks/use-active-section'
import { useTranslation } from '#/hooks/use-locale'
import { localeParams, splitLocale } from '#/lib/locale'

import { LocaleSwitch } from './locale-switch'
import { parentStop, type Stop, stopNumber, STOPS } from './navigation'
import { Ja } from './typography/ja'

const STOP_IDS = STOPS.map((stop) => stop.id)

/** Quiet until current, hovered or focused. */
const STOP_LINK =
  'group small-print text-ink-soft ease-kyu hover:text-ink focus-visible:text-ink aria-[current]:text-ink relative flex h-9 w-full items-center justify-center transition-colors duration-(--dur-kyu)'

/**
 * The name of a stop: a flag that slides out of the spine, over the page. Pointing anywhere on
 * the list brings all of them out, one after the other, and the one under the pointer is lit.
 */
const FLAG =
  'bg-paper text-ink border-rule ease-jo pointer-events-none absolute top-1/2 left-full -translate-x-3 -translate-y-1/2 border px-3 py-1.5 whitespace-nowrap opacity-0 transition-[opacity,translate,background-color,color] duration-(--dur-kyu) group-hover/stops:translate-x-0 group-hover/stops:opacity-100 group-hover:bg-ink group-hover:text-paper group-focus-visible:bg-ink group-focus-visible:text-paper group-focus-visible:translate-x-0 group-focus-visible:opacity-100'

export function Spine() {
  const { locale, t } = useTranslation()
  const path = useLocation({ select: (location) => splitLocale(location.pathname).path })
  const onHome = path === '/'
  const active = useActiveSection(STOP_IDS, onHome)
  const parent = parentStop(path)

  return (
    <div className="spine border-rule bg-obi/55 text-ink fixed inset-y-0 left-0 z-40 flex w-(--spine) flex-col items-center justify-between border-r print:hidden">
      <SpineLink
        stop={STOPS[0]}
        onHome={onHome}
        label={`${site.name}, ${t.nav.home}`}
        className="flex py-1"
      >
        <Ja term="signature" className="tategaki text-accent text-lg leading-none lg:text-xl" />
      </SpineLink>

      <nav aria-label={t.a11y.journey} className="group/stops w-full">
        <ol>
          {STOPS.map((stop, index) => (
            <li key={stop.key}>
              <SpineLink
                stop={stop}
                onHome={onHome}
                current={currentValue(stop, active, parent)}
                className={STOP_LINK}
              >
                <span aria-hidden="true">{stopNumber(stop.key)}</span>
                <span className={FLAG} style={{ transitionDelay: `${index * 25}ms` }}>
                  {t.nav[stop.key]}
                </span>
                {/* The mark of the current stop: a notch on the inner edge of the band. */}
                <span
                  aria-hidden="true"
                  className="bg-accent ease-jo absolute top-1/2 -right-px h-0.5 w-0 -translate-y-1/2 transition-[width] duration-(--dur-ha) group-aria-[current]:w-2.5"
                />
              </SpineLink>
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex flex-col items-center gap-4">
        {/* The one page outside the journey that the spine names: it is what a jury looks for. */}
        <Link
          to="/{-$locale}/tech-watch"
          params={localeParams(locale)}
          aria-current={path === '/tech-watch' ? 'page' : undefined}
          className="small-print text-ink-soft ease-kyu hover:text-ink aria-[current]:text-accent px-1 py-2 transition-colors duration-(--dur-kyu) [writing-mode:vertical-rl]"
        >
          {t.nav.techWatch}
        </Link>
        <LocaleSwitch className="small-print text-ink-soft ease-kyu hover:text-ink px-1 py-2 transition-colors duration-(--dur-kyu)" />
        <SideFlip />
      </div>

      {/* How much of the page has been read. Decorative: the stops carry the information. */}
      <span
        aria-hidden="true"
        className="spine-progress bg-accent absolute inset-y-0 -right-px w-px origin-top"
      />
    </div>
  )
}

/** How long the page may take to glide to a stop after a press on the spine. */
const GLIDE_WINDOW_MS = 1200

/**
 * Makes the jump to a stop glide instead of cutting.
 *
 * Smooth scrolling is switched on for this one jump only. Left on for the whole document
 * (`scroll-behavior: smooth` in the stylesheet), it would also animate what must be instant:
 * the router restoring a scroll position on "back", or landing on a section after a page
 * change. Reduced motion: the jump cuts.
 */
function glide(): void {
  const root = document.documentElement
  if (root.dataset['motion'] !== 'on') return

  root.style.scrollBehavior = 'smooth'
  window.setTimeout(() => {
    root.style.removeProperty('scroll-behavior')
  }, GLIDE_WINDOW_MS)
}

/**
 * `aria-current` of a stop: "location" for the section being read on the home page, "true" for
 * the stop a deep page belongs to. The two never apply at once.
 */
function currentValue(
  stop: Stop,
  active: string | undefined,
  parent: string | undefined,
): 'location' | 'true' | undefined {
  if (stop.id === active) return 'location'
  return stop.key === parent ? 'true' : undefined
}

interface SpineLinkProps {
  readonly stop: Stop | undefined
  /** Whether the home page, which contains the stops, is the current page. */
  readonly onHome: boolean
  /** Accessible name, when the visible content is not one. */
  readonly label?: string
  readonly current?: 'location' | 'true' | undefined
  readonly className: string
  readonly children: ReactNode
}

/** A link to a stop: an in-page anchor on the home page, a route change anywhere else. */
function SpineLink({ stop, onHome, label, current, className, children }: SpineLinkProps) {
  const { locale } = useTranslation()
  if (stop === undefined) return null

  if (onHome) {
    return (
      <a
        href={`#${stop.id}`}
        onClick={glide}
        aria-label={label}
        aria-current={current}
        className={className}
      >
        {children}
      </a>
    )
  }

  return (
    <Link
      to="/{-$locale}"
      params={localeParams(locale)}
      hash={stop.id}
      // Every page is under the home page: without this, the router calls all the stops current.
      activeOptions={{ exact: true }}
      aria-label={label}
      aria-current={current}
      className={className}
    >
      {children}
    </Link>
  )
}
