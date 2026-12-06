/**
 * The legal notice ("mentions légales").
 *
 * French law asks every site to say who publishes it and who hosts it. A person who publishes
 * a site outside any professional activity may keep their details to themselves, as long as
 * the host is named and knows who they are: that is the case here, and the page says so with
 * its legal basis.
 *
 * It also says, in plain words, what the site does with personal data (nothing leaves the
 * browser) and whose the album covers are, and it gives the address to write to. No postal
 * address is printed, and none may be added by guessing.
 *
 * TODO(tom): it assumes the site is not part of your business. The business starts on
 * 20 February 2027: if the site then promotes Wyck as a self-employed activity, it must print
 * your address and your SIREN number as well. A personal site that only mentions it is not that.
 */
import { PageHeader } from '#/components/headings'
import { legal, LEGAL_SECTIONS } from '#/content/legal'
import { site } from '#/content/site'
import { useTranslation } from '#/hooks/use-locale'

export function LegalPage() {
  const { locale, t } = useTranslation()

  return (
    <article>
      <PageHeader eyebrow={`${site.name}, ${site.year}`} title={t.legal.title} />

      <div>
        {LEGAL_SECTIONS.map((key) => {
          const section = legal[locale][key]
          return (
            <section
              key={key}
              aria-labelledby={`legal-${key}`}
              data-reveal="row"
              className="grid gap-x-12 gap-y-3 py-7 lg:grid-cols-[18rem_1fr] lg:py-8"
            >
              <h2 id={`legal-${key}`} className="text-2xl lg:text-3xl">
                {section.heading}
              </h2>
              <div className="max-w-[58ch] space-y-5 text-lg">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {key === 'contact' ? (
                  <p>
                    <a href={`mailto:${site.email}`} className="text-link">
                      {site.email}
                    </a>
                  </p>
                ) : null}
              </div>
            </section>
          )
        })}
      </div>
    </article>
  )
}
