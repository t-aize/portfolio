/**
 * The way out: the last stop of the journey, and the small print.
 *
 * Contact closes every page rather than having one of its own: wherever a curious visitor ends
 * up, the way to say hello is at the bottom. It is links only, by choice: no form, so no
 * third-party service and nothing to moderate. Beside it, the record has reached its last
 * groove and can be turned over (`features/discoveries/end-of-record.tsx`).
 */
import { Link } from '@tanstack/react-router'

import { site } from '#/content/site'
import { EndOfRecord } from '#/features/discoveries/end-of-record'
import { useTranslation } from '#/hooks/use-locale'
import { localeParams } from '#/lib/locale'

import { ExternalLink } from './external-link'
import { SectionGloss, SectionHeading } from './headings'
import { stopId, stopNumber } from './navigation'
import { Ja } from './typography/ja'

const QUIET_LINK = 'ease-kyu hover:text-ink transition-colors duration-(--dur-kyu)'

export function SiteFooter() {
  const { locale, t } = useTranslation()

  return (
    <footer className="mx-auto max-w-[100rem] px-5 sm:px-8 lg:px-10">
      <section
        id={stopId('contact')}
        aria-labelledby="contact-heading"
        className="relative isolate pt-10 pb-16 lg:pt-14 lg:pb-24"
      >
        <SectionGloss term="contact" />
        <div className="grid gap-x-16 gap-y-12 md:grid-cols-[minmax(0,34rem)_auto] md:items-end md:justify-start">
          <div>
            <SectionHeading id="contact-heading" number={stopNumber('contact')}>
              {t.contact.heading}
            </SectionHeading>
            <p
              data-reveal="rise"
              className="mt-8 max-w-[36ch] text-xl leading-snug lg:text-2xl lg:leading-snug"
            >
              {t.contact.body}
            </p>
            <p
              data-reveal="rise"
              className="mt-8 text-4xl font-[450] tracking-[-0.02em] lg:text-6xl"
            >
              {/* TODO(tom): add an e-mail link here once `site.links` has one. */}
              <ExternalLink href={site.links.github} className="text-link">
                github.com/{site.handle}
              </ExternalLink>
            </p>
          </div>
          <EndOfRecord />
        </div>
      </section>

      <div className="small-print border-rule text-ink-soft flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t py-6">
        <p className="flex items-center gap-3">
          <span>{site.name}</span>
          <Ja term="signature" className="text-accent text-sm leading-none tracking-normal" />
          <span>{site.year}</span>
        </p>
        <nav aria-label={t.a11y.footerNavigation}>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link to="/{-$locale}/veille" params={localeParams(locale)} className={QUIET_LINK}>
                {t.nav.veille}
              </Link>
            </li>
            <li>
              <Link to="/{-$locale}/colophon" params={localeParams(locale)} className={QUIET_LINK}>
                {t.nav.colophon}
              </Link>
            </li>
            <li>
              <Link
                to="/{-$locale}/mentions-legales"
                params={localeParams(locale)}
                className={QUIET_LINK}
              >
                {t.nav.legal}
              </Link>
            </li>
            <li>
              <ExternalLink href={site.links.repository} className={QUIET_LINK}>
                {t.project.source}
              </ExternalLink>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
