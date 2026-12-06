/**
 * The sheet of the CV: one page of A4, drawn from `content/cv.ts`.
 *
 * It is a plain function of the language. It reads nothing from the router, the browser or a
 * store, on purpose: the same component is rendered by the page of the CV, by the preview
 * window, and by `scripts/cv-pdf.ts` outside any browser to fingerprint what the PDF files
 * were printed from. What it returns for a language is the CV in that language, and nothing
 * else decides it.
 *
 * Its look is in `design/cv.css`, which also explains how one piece of markup can be a page
 * of paper, a picture of that page on a screen, and a column of text on a phone.
 *
 * Reading order is the order of the markup: name, what I am looking for, how to reach me,
 * then experience and projects, then the side column. A screen reader and a PDF reader get
 * the same order as the eye.
 */
import type { ReactNode } from 'react'

import { Ja } from '#/components/typography/ja'
import {
  type Cv,
  cv,
  type CvEntry,
  type CvFact,
  cvHeadings,
  type CvProject,
  printedUrl,
} from '#/content/cv'
import { site } from '#/content/site'
import { type Locale, localizePath } from '#/lib/locale'

interface CvSheetProps {
  readonly locale: Locale
  /** The CV to draw. Always the one of `content/cv.ts`, except in tests (the photo slot). */
  readonly content?: Cv
}

export function CvSheet({ locale, content = cv }: CvSheetProps) {
  const headings = cvHeadings[locale]
  /** Where this very sheet lives online, printed at its foot: paper should lead back. */
  const address = `${site.url}${localizePath(locale, '/cv')}`

  return (
    <div className="cv-sheet" lang={locale}>
      <div className="cv-page">
        <div className="cv-body">
          <header className="cv-head" data-photo={content.photo === undefined ? undefined : ''}>
            {content.photo === undefined ? null : (
              <img className="cv-photo" src={content.photo.src} alt={content.photo.alt[locale]} />
            )}
            <div>
              <h1 className="cv-name">{content.name}</h1>
              <p className="cv-role">{content.role[locale]}</p>
              {content.objective === undefined ? null : (
                <p className="cv-objective">{content.objective[locale]}</p>
              )}
            </div>
            <dl className="cv-contact">
              {content.contact.map((channel) => (
                <Channel
                  key={channel.id}
                  label={channel.label[locale]}
                  text={channel.text[locale]}
                  href={channel.href}
                />
              ))}
            </dl>
          </header>

          <p className="cv-profile">{content.profile[locale]}</p>

          <div className="cv-columns">
            <div className="cv-column">
              <Section heading={headings.experience}>
                {content.experience.map((entry) => (
                  <Entry key={entry.id} entry={entry} locale={locale} />
                ))}
              </Section>
              <Section heading={headings.projects}>
                {content.projects.map((project) => (
                  <Project key={project.id} project={project} locale={locale} />
                ))}
              </Section>
            </div>

            <div className="cv-column" data-side="">
              <Section heading={headings.education}>
                {content.education.map((entry) => (
                  <Entry key={entry.id} entry={entry} locale={locale} />
                ))}
              </Section>
              <Facts heading={headings.skills} facts={content.skills} locale={locale} />
              <Facts heading={headings.more} facts={content.more} locale={locale} />
            </div>
          </div>

          <p className="cv-small cv-foot">
            <a href={address}>{printedUrl(address)}</a>
            <span>{content.updated[locale]}</span>
          </p>
        </div>

        {/*
          The band of the site, as on a record: whose it is, what it is, and the seal. Last in
          the markup, first on the page: see section 2 of design/cv.css.
        */}
        <div className="cv-spine" aria-hidden="true">
          <span className="cv-small cv-spine-text">
            {content.name}, CV {site.year}
          </span>
          <Ja term="signature" className="cv-spine-seal" />
        </div>
      </div>
    </div>
  )
}

interface ChannelProps {
  readonly label: string
  readonly text: string
  /** What the line opens. A city opens nothing and is printed as plain text. */
  readonly href: string | undefined
}

function Channel({ label, text, href }: ChannelProps) {
  return (
    <>
      <dt className="cv-small">{label}</dt>
      <dd>{href === undefined ? text : <a href={href}>{text}</a>}</dd>
    </>
  )
}

interface SectionProps {
  readonly heading: string
  readonly children: ReactNode
}

function Section({ heading, children }: SectionProps) {
  return (
    <section>
      <h2 className="cv-small cv-heading">{heading}</h2>
      <ul className="cv-list">{children}</ul>
    </section>
  )
}

interface EntryProps {
  readonly entry: CvEntry
  readonly locale: Locale
}

function Entry({ entry, locale }: EntryProps) {
  return (
    <li>
      <div className="cv-entry-head">
        <h3 className="cv-entry-title">{entry.title[locale]}</h3>
        <p className="cv-small cv-entry-when">{entry.period[locale]}</p>
      </div>
      {entry.text === undefined ? null : (
        <p className="cv-entry-text">
          {entry.text[locale]}
          {entry.link === undefined ? null : (
            <>
              {' '}
              <a href={entry.link[locale].href}>{entry.link[locale].text}</a>
            </>
          )}
        </p>
      )}
    </li>
  )
}

interface ProjectProps {
  readonly project: CvProject
  readonly locale: Locale
}

function Project({ project, locale }: ProjectProps) {
  return (
    <li>
      <div className="cv-entry-head">
        <h3 className="cv-entry-title">{project.title}</h3>
        {project.link === undefined ? null : (
          <p className="cv-entry-link">
            <a href={project.link.href}>{project.link.text}</a>
          </p>
        )}
      </div>
      <p className="cv-small cv-entry-stack">{project.stack.join(', ')}</p>
      <p className="cv-entry-text">{project.text[locale]}</p>
    </li>
  )
}

interface FactsProps {
  readonly heading: string
  readonly facts: readonly CvFact[]
  readonly locale: Locale
}

function Facts({ heading, facts, locale }: FactsProps) {
  return (
    <section>
      <h2 className="cv-small cv-heading">{heading}</h2>
      <dl className="cv-list">
        {facts.map((fact) => (
          <div key={fact.id} className="cv-fact">
            <dt className="cv-small">{fact.label[locale]}</dt>
            <dd>{fact.text[locale]}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
