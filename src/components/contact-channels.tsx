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
import { FileText, Mail, MailOpen } from 'lucide-react'
import type { ComponentType, ReactNode } from 'react'

import { site } from '#/content/site'
import { CvPreview } from '#/features/cv/cv-preview'
import { PaperPlane, usePaperPlane } from '#/features/paper-plane/paper-plane'
import { useTranslation } from '#/hooks/use-locale'

import { CopyButton } from './copy-button'
import { ExternalLink } from './external-link'
import { GitHubIcon, LinkedInIcon } from './icons'

/** A profile URL as a short handle: `https://www.linkedin.com/in/someone/` gives `in/someone`. */
export function profileHandle(url: string): string {
  return new URL(url).pathname.replaceAll(/^\/|\/$/gu, '')
}

const LINK = 'text-link pencil-link [overflow-wrap:anywhere]'

/** The marks are sized with the small print they sit next to, not with the large link. */
const ICON = 'size-6 shrink-0 lg:size-7'

export function ContactChannels() {
  const { t } = useTranslation()
  const plane = usePaperPlane()

  return (
    <div className="relative">
      <PaperPlane plane={plane} />
      <ul className="border-rule border-b">
        <Channel icon={Envelope} name={t.contact.channels.email}>
          <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href={`mailto:${site.email}`} className={LINK}>
              {site.email}
            </a>
            <CopyButton
              text={site.email}
              label={t.contact.copyLabel}
              copy={t.contact.copy}
              copied={t.contact.copied}
              onCopied={() => {
                plane.fly()
              }}
            />
          </span>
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
        <Channel icon={FileText} name={t.contact.channels.cv}>
          <CvPreview className={LINK} />
        </Channel>
      </ul>
    </div>
  )
}

/** The envelope opens while its row is pointed at. */
function Envelope({ className = '', strokeWidth = 1.5 }: IconProps) {
  return (
    <span className="grid *:col-start-1 *:row-start-1">
      <Mail
        className={`${className} group-focus-within:opacity-0 group-hover:opacity-0`}
        strokeWidth={strokeWidth}
      />
      <MailOpen
        className={`${className} ease-jo -translate-y-px opacity-0 transition-transform duration-(--dur-kyu) group-focus-within:-translate-y-[3px] group-focus-within:opacity-100 group-hover:-translate-y-[3px] group-hover:opacity-100`}
        strokeWidth={strokeWidth}
      />
    </span>
  )
}

interface IconProps {
  readonly className?: string
  readonly strokeWidth?: number
}

interface ChannelProps {
  /** From Lucide, or one of the two logos of `icons.tsx`. */
  readonly icon: ComponentType<IconProps>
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
      className="group border-rule relative grid gap-x-6 gap-y-1 border-t py-4 sm:grid-cols-[9.5rem_1fr] sm:items-center lg:py-6"
    >
      {/* A band of paper that slides under the row that is pointed at. */}
      <span
        aria-hidden="true"
        className="bg-surface ease-jo absolute -inset-x-4 inset-y-0 -z-10 origin-left scale-x-0 transition-transform duration-(--dur-ha) group-focus-within:scale-x-100 group-hover:scale-x-100"
      />
      <span className="small-print text-ink-soft group-hover:text-accent flex items-center gap-3 transition-colors duration-(--dur-kyu)">
        <span className="ease-jo transition-transform duration-(--dur-kyu) group-focus-within:-translate-y-0.5 group-hover:-translate-y-0.5">
          <Icon className={ICON} strokeWidth={1.5} />
        </span>
        {name}
      </span>
      <span className="text-xl font-[450] tracking-[-0.01em] sm:text-2xl lg:text-3xl">
        {children}
      </span>
    </li>
  )
}
