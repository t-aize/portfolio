/**
 * Site-wide facts: who, where, and the links that leave the site.
 *
 * Single source of truth for the canonical origin (SEO tags, sitemap, robots.txt), the author's
 * name and the contact links. Translated strings live in `content/i18n`.
 */
export const site = {
  /** Display name. The family name stays an initial on purpose. */
  name: 'Tom B.',
  /** GitHub handle, shown where a link needs a visible label. */
  handle: 't-aize',
  /**
   * Canonical origin, no trailing slash. The domain is the target one: it has to be bought and
   * attached to the Vercel project before the canonical and hreflang URLs resolve.
   */
  url: 'https://thisistom.dev',
  /** Year of this edition. */
  year: 2026,
  links: {
    github: 'https://github.com/t-aize',
    repository: 'https://github.com/t-aize/portfolio',
    // TODO(tom): add an e-mail address and any other profile you want public. Nothing was
    // invented here: until then, GitHub is the only way to reach you from the site.
  },
} as const

export type Site = typeof site
