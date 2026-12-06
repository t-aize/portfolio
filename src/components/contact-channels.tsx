/**
 * The ways to reach Tom: e-mail, LinkedIn, GitHub, and his CV.
 *
 * One row per channel: a small mark, the name of the channel, and the link. The name is real
 * text, so the mark is only decoration and a screen reader hears "E-mail", then the address.
 *
 * The e-mail address is written in clear, in the text and in a plain `mailto:` link. Disguising
 * it was considered and left out, for three reasons:
 * - the site promises that everything works without JavaScript, and every disguise that
 *   survives that promise (HTML entities, reversed text, an image, "name at domain") is either
 *   undone by any harvester worth the name or breaks copy and paste, screen readers, or both;
 * - the address is public anyway: it is in this repository and on the PDF of the CV;
 * - a recruiter who cannot click the address costs more than the spam a mailbox filters.
 * What does help is that the address appears in one place on the page and nowhere in the
 * metadata, so it is not multiplied.
 *
 * The CV is not a way to write to Tom, but it is what a visitor who came for a hire looks for
 * next to the address, so it is the fourth row.
 */
import type { ReactNode } from 'react'

import { site } from '#/content/site'
import { CvPreview } from '#/features/cv/cv-preview'
import { useTranslation } from '#/hooks/use-locale'

import { ExternalLink } from './external-link'
import { GitHubIcon, LinkedInIcon, MailIcon, SheetIcon } from './icons'

/** A profile URL as a short handle: `https://www.linkedin.com/in/someone/` gives `in/someone`. */
export function profileHandle(url: string): string {
  return new URL(url).pathname.replaceAll(/^\/|\/$/gu, '')
}

const LINK = 'text-link [overflow-wrap:anywhere]'

/** The marks are sized with the small print they sit next to, not with the large link. */
const ICON = 'size-5 shrink-0'

export function ContactChannels() {
  const { t } = useTranslation()

  return (
    <ul className="border-rule mt-10 max-w-[44rem] border-b">
      <Channel icon={MailIcon} name={t.contact.channels.email}>
        <a href={`mailto:${site.email}`} className={LINK}>
          {site.email}
        </a>
      </Channel>
      <Channel icon={LinkedInIcon} name={t.contact.channels.linkedin}>
        <ExternalLink href={site.links.linkedin} className={LINK} me>
          {profileHandle(site.links.linkedin)}
        </ExternalLink>
      </Channel>
      <Channel icon={GitHubIcon} name={t.contact.channels.github}>
        <ExternalLink href={site.links.github} className={LINK} me>
          {site.handle}
        </ExternalLink>
      </Channel>
      <Channel icon={SheetIcon} name={t.contact.channels.cv}>
        <CvPreview className={LINK} />
      </Channel>
    </ul>
  )
}

interface ChannelProps {
  /** One of the marks of `icons.tsx`. */
  readonly icon: (props: { readonly className?: string }) => ReactNode
  readonly name: string
  readonly children: ReactNode
}

/**
 * A row. On a phone the name sits above the link, so a long address keeps the whole width; from
 * a small tablet up they share a line, the names in a column of their own.
 */
function Channel({ icon: Icon, name, children }: ChannelProps) {
  return (
    <li
      data-reveal="row"
      className="border-rule grid gap-x-6 gap-y-1 border-t py-4 sm:grid-cols-[9.5rem_1fr] sm:items-center lg:py-5"
    >
      <span className="small-print text-ink-soft flex items-center gap-3">
        <Icon className={ICON} />
        {name}
      </span>
      <span className="text-xl font-[450] tracking-[-0.01em] sm:text-2xl lg:text-3xl">
        {children}
      </span>
    </li>
  )
}
