/**
 * The way out: the last stop of the journey, and the small print.
 *
 * Contact closes every page rather than having one of its own: wherever a curious visitor ends
 * up, the way to say hello is at the bottom. It is links only, by choice: no form, so no
 * third-party service and nothing to moderate. The links themselves are in
 * `contact-channels.tsx`.
 */
import { Link } from '@tanstack/react-router'

import { site } from '#/content/site'
import { useTranslation } from '#/hooks/use-locale'
import { localeParams } from '#/lib/locale'

import { ContactChannels } from './contact-channels'
import { ExternalLink } from './external-link'
import { SectionHeading } from './headings'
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
        className="relative isolate pt-10 pb-[calc(4rem+var(--safe-bottom))] lg:pt-14 lg:pb-[calc(6rem+var(--safe-bottom))]"
      >
        <SectionHeading id="contact-heading" number={stopNumber('contact')} gloss="contact">
          {t.contact.heading}
        </SectionHeading>
        <div className="mt-10 grid items-start gap-x-16 gap-y-10 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <p
            data-reveal="rise"
            className="max-w-[30ch] text-2xl leading-snug lg:text-3xl lg:leading-snug"
          >
            {t.contact.body}
          </p>
          <ContactChannels />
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
              <Link to="/{-$locale}/ecoute" params={localeParams(locale)} className={QUIET_LINK}>
                {t.nav.listening}
              </Link>
            </li>
            <li>
              <Link to="/{-$locale}/cv" params={localeParams(locale)} className={QUIET_LINK}>
                {t.nav.cv}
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
