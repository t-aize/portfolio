/**
 * A link that leaves the site.
 *
 * Outbound links open in a new tab so the visitor keeps their place on the record. That is only
 * polite if it is announced: sighted visitors get a small arrow, screen-reader users get the
 * words "(new tab)" in their language. `rel="noopener noreferrer"` keeps the destination from learning
 * where the visitor came from, and from reaching back into this page.
 *
 * A link to one of Tom's own profiles also says `rel="me"`: the plain, standard way to tell
 * a machine that the person behind this site and behind that profile is the same one.
 */
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { useTranslation } from '#/hooks/use-locale'

interface ExternalLinkProps {
  readonly href: string
  readonly children: ReactNode
  readonly className?: string | undefined
  /** Set on links to the author's own profiles (GitHub, LinkedIn). */
  readonly me?: boolean | undefined
}

export function ExternalLink({ href, children, className, me = false }: ExternalLinkProps) {
  const { t } = useTranslation()

  return (
    <a
      href={href}
      target="_blank"
      rel={me ? 'me noopener noreferrer' : 'noopener noreferrer'}
      className={className}
    >
      {children}
      <ArrowUpRight
        className="arrow-out mr-[-0.12em] ml-[0.08em] inline-block size-[0.85em] align-[-0.06em]"
        strokeWidth={1.75}
      />
      <span className="sr-only"> {t.a11y.externalLink}</span>
    </a>
  )
}
