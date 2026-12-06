/**
 * The colophon (奥付): how the site was made.
 *
 * A Japanese book ends with a page that credits its making: typefaces, printer, edition. This
 * is that page, and it stays a page of credits: tools, typefaces, whose the artwork is, what
 * the browser remembers. It does not explain the idea of the site. A first version did, at
 * length, and read like a manual for something that should simply be felt.
 *
 * Each section is a heading and one or more paragraphs taken from `content/colophon.ts`. A paragraph
 * may contain a placeholder for a number that comes from the code, so the page cannot
 * contradict what the site really ships.
 */
import type { ReactNode } from 'react'

import { ExternalLink } from '#/components/external-link'
import { PageHeader } from '#/components/headings'
import { colophon, COLOPHON_SECTIONS } from '#/content/colophon'
import { japaneseCharacters } from '#/content/japanese-characters'
import { site } from '#/content/site'
import { useTranslation } from '#/hooks/use-locale'
import { interpolate } from '#/lib/interpolate'

/** What the placeholders of the colophon's paragraphs stand for. */
const VALUES: Readonly<Record<string, ReactNode>> = {
  glyphs: japaneseCharacters().length,
}

export function ColophonPage() {
  const { locale, t } = useTranslation()

  return (
    <article>
      <PageHeader
        eyebrow={`${site.name}, ${site.year}`}
        title={t.colophon.title}
        gloss="colophon"
      />

      <div>
        {COLOPHON_SECTIONS.map((key) => {
          const section = colophon[locale][key]
          return (
            <section
              key={key}
              aria-labelledby={`colophon-${key}`}
              data-reveal="row"
              className="grid gap-x-12 gap-y-3 py-7 lg:grid-cols-[18rem_1fr] lg:py-8"
            >
              <h2 id={`colophon-${key}`} className="text-2xl lg:text-3xl">
                {section.heading}
              </h2>
              <div className="max-w-[58ch] space-y-5 text-lg">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{interpolate(paragraph, VALUES)}</p>
                ))}
                {key === 'source' ? (
                  <p>
                    <ExternalLink href={site.links.repository} className="text-link">
                      {t.colophon.viewSource}
                    </ExternalLink>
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
