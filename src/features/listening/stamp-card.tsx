/**
 * The stamp card: one stamp for each record that has been opened.
 *
 * Shops in Japan hand out cards like this one, and so do the "stamp rallies" of railway
 * stations: a stamp per visit, something at the end. Here the something is a hidden track,
 * which takes the place of the card once it is full (`shelf.tsx`). Nothing else on the site
 * mentions it.
 *
 * The card is paper, like the notes of the records, and drawn for this site. The stamps are
 * decoration; what they say is written under them as text ("2 sur 4"), and the change is
 * announced politely to screen readers when the card fills.
 *
 * It is rendered empty in the prerendered HTML: the stamps come from the browser's own memory
 * (`discoveries/memory.ts`) once the page has hydrated.
 */
import { Ja } from '#/components/typography/ja'
import { trackNumber } from '#/content/projects'
import { useTranslation } from '#/hooks/use-locale'
import { interpolateText } from '#/lib/interpolate'

interface StampCardProps {
  /** Slugs of the records that count, in shelf order. */
  readonly slugs: readonly string[]
  /** Slugs of the records opened so far. */
  readonly opened: readonly string[]
  /** Set while a full card is on its way out (see `shelf.tsx`). */
  readonly leaving?: boolean
}

export function StampCard({ slugs, opened, leaving = false }: StampCardProps) {
  const { t } = useTranslation()
  const count = slugs.filter((slug) => opened.includes(slug)).length
  const complete = count === slugs.length

  return (
    <aside
      aria-labelledby="stamps-heading"
      data-reveal="row"
      data-leaving={leaving ? '' : undefined}
      className="stamp-card"
    >
      <h3 id="stamps-heading" className="stamp-card-title">
        {t.discoveries.card.heading}
      </h3>
      <ol aria-hidden="true" className="stamps">
        {slugs.map((slug, index) => (
          <li key={slug} data-stamped={opened.includes(slug) ? '' : undefined} className="stamp">
            <span className="stamp-number">{trackNumber(index)}</span>
            <span className="stamp-seal">
              <Ja term="signature" />
            </span>
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="stamp-card-line">
        {interpolateText(t.discoveries.card.progress, { count, total: slugs.length })}{' '}
        {complete ? t.discoveries.card.complete : t.discoveries.card.hint}
      </p>
    </aside>
  )
}
