/**
 * What Tom listens to. It used to be a stop of the home page, between the person and the way to
 * write to them; here it can be as playful as it likes without standing in front of the work.
 */
import { PageHeader } from '#/components/headings'
import { site } from '#/content/site'
import { Listening } from '#/features/listening/listening'
import { useTranslation } from '#/hooks/use-locale'

export function ListeningPage() {
  const { t } = useTranslation()

  return (
    <article>
      <PageHeader eyebrow={site.name} title={t.listening.heading} gloss="music" />
      <Listening />
    </article>
  )
}
