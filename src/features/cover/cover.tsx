/**
 * The cover: the front of the sleeve, and the first screen of the journey.
 *
 * On the left, who and what: a name, one sentence set large, what has been built, three facts
 * (the tools first) and three links, to the projects, the code and the CV: what a recruiter has
 * time for. On the right, smaller than the text, a record with the projects pressed on it (`record.tsx`), which can be
 * turned, thrown and played. On a phone the record comes under the text.
 *
 * The text is in the prerendered HTML. Its arrival is an enhancement written in section 1 of
 * `design/motion.css`: each part carries the beat it comes in on (`--at`), and the stylesheet
 * plays them as one movement, from the first paint.
 */
import { Link } from '@tanstack/react-router'

import { ExternalLink } from '#/components/external-link'
import { GitHubIcon } from '#/components/icons'
import { stopId } from '#/components/navigation'
import { statementNotes } from '#/content/annotations'
import { site } from '#/content/site'
import { ArrivingText } from '#/features/annotations/annotated-text'
import { useTranslation } from '#/hooks/use-locale'
import { cssVars } from '#/lib/css-vars'
import { localeParams } from '#/lib/locale'

import { Record } from './record'

/** When the facts come in, in beats after the first paint, and how far apart. */
const FACTS_ENTRY = 1
const FACTS_STEP = 0.125

export function Cover() {
  const { locale, t } = useTranslation()

  return (
    <section
      id={stopId('cover')}
      aria-labelledby="cover-name"
      className="relative isolate grid gap-x-12 gap-y-12 pt-8 pb-8 lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_min(37vw,100svh-15rem,38rem)] lg:items-center lg:py-8"
    >
      <div>
        <h1 id="cover-name" className="arrive text-3xl lg:text-4xl">
          {site.name}
        </h1>
        <p className="mt-4 max-w-[17ch] text-[clamp(2.9rem,min(0.75rem+4.8vw,11svh),6.25rem)] leading-[0.98] font-[450] tracking-[-0.03em] text-balance lg:mt-6">
          <ArrivingText notes={statementNotes[locale]}>{t.home.statement}</ArrivingText>
        </p>
        <p className="arrive mt-8 max-w-[42ch] text-xl leading-snug [--at:0.75] lg:mt-10 lg:text-2xl lg:leading-snug">
          {t.home.lead}
        </p>
        <dl className="mt-8 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
          {t.home.facts.map((fact, index) => (
            <div
              key={fact.label}
              className="arrive col-span-2 grid grid-cols-subgrid items-baseline"
              style={cssVars({ '--at': FACTS_ENTRY + index * FACTS_STEP })}
            >
              <dt className="small-print text-ink-soft">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <ul className="arrive mt-9 flex flex-wrap items-center gap-x-7 gap-y-4 text-xl [--at:1.5]">
          <li>
            <a href={`#${stopId('catalogue')}`} className="pill block px-5 py-2" data-on="">
              {t.home.seeProjects}
            </a>
          </li>
          <li className="flex items-center gap-2.5">
            <GitHubIcon className="size-5 shrink-0" />
            <ExternalLink href={site.links.github} className="text-link" me>
              GitHub
            </ExternalLink>
          </li>
          <li>
            <Link to="/{-$locale}/cv" params={localeParams(locale)} className="text-link">
              {t.home.seeCv}
            </Link>
          </li>
        </ul>
      </div>

      <Record />
    </section>
  )
}
