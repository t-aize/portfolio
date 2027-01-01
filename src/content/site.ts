/**
 * Site-wide facts: who, where, and the links that leave the site.
 *
 * Single source of truth for the canonical origin (SEO tags, sitemap, robots.txt), the author's
 * name and the contact links. Translated strings live in `content/i18n`.
 *
 * The three ways to reach Tom (e-mail, LinkedIn, GitHub) are public by his own choice. The
 * address is written in clear: see `components/contact-channels.tsx` for why it is not
 * disguised.
 */
export const site = {
  /**
   * Display name. On the site the family name stays an initial. The CV is the one place that
   * prints it in full (see `content/cv.ts`), as do the e-mail address and the LinkedIn URL.
   */
  name: 'Tom B.',
  /** GitHub handle, shown where a link needs a visible label. */
  handle: 't-aize',
  /**
   * Canonical origin, no trailing slash. Every canonical and hreflang URL, the sitemap and the
   * CV are built from it.
   */
  url: 'https://thisistom.dev',
  /** Year of this edition. */
  year: 2027,
  /** Contact address, shown in the contact section, in the legal notice and on the CV. */
  email: 'tom.bialecki2211@gmail.com',
  links: {
    github: 'https://github.com/t-aize',
    linkedin: 'https://www.linkedin.com/in/tom-bialecki-464a65270/',
    repository: 'https://github.com/t-aize/portfolio',
  },
} as const

export type Site = typeof site

/**
 * The address of a profile or of a repository, in short: `https://www.linkedin.com/in/someone/`
 * gives `in/someone`, and `https://github.com/someone/thing` gives `someone/thing`.
 */
export function profileHandle(url: string): string {
  return new URL(url).pathname.replaceAll(/^\/|\/$/gu, '')
}
