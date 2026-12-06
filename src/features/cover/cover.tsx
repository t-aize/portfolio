/**
 * The cover: the front of the sleeve, and the first screen of the journey.
 *
 * A record cover says one thing; so does this. The living background is its picture, and the
 * space around the sentence is 間 (ma): the interval that lets it be read slowly.
 *
 * What is on it:
 * - the signature, トム, set vertically and very large in the top right corner, the way a
 *   Japanese sleeve prints the artist's name. It is the one loud mark of the page. On a
 *   phone there is no margin to stand it in, so it is set as a line above the name instead;
 * - the name, then the statement, which arrives word by word after the intro (`SplitText`);
 * - a short introduction and three facts, set like the credits at the bottom of a sleeve.
 *
 * Nothing on it says "scroll". The cover is only as tall as what it says, so the catalogue
 * starts underneath it on the same screen: what comes next is visible, which is clearer than
 * an instruction. It starts at the top of the page, with no empty band above it.
 *
 * Everything is plain text in the prerendered HTML. The arrival is an enhancement written in
 * section 2 of `design/motion.css`: each part carries the beat it comes in on (`--at`), and
 * the stylesheet plays them as one movement. The component has no state and no effect.
 */
import { stopId } from '#/components/navigation'
import { Ja } from '#/components/typography/ja'
import { site } from '#/content/site'
import { useTranslation } from '#/hooks/use-locale'
import { cssVars } from '#/lib/css-vars'
import { SplitText } from '#/motion/split-text'

/** When the facts come in, in beats after the arrival starts, and how far apart. */
const FACTS_ENTRY = 2.5
const FACTS_STEP = 0.25

/** Entry of a part in the arrival (section 2 of `design/motion.css`). */
function entryAt(beats: number) {
  return cssVars({ '--at': beats })
}

export function Cover() {
  const { t } = useTranslation()

  return (
    <section
      id={stopId('cover')}
      aria-labelledby="cover-name"
      className="relative isolate pt-8 pb-8 sm:[--sign:clamp(7rem,min(2rem+15vw,26svh),17rem)] lg:pt-10"
    >
      <Ja
        term="signature"
        className="cover-sign text-accent sm:tategaki pointer-events-none mb-8 block text-[5.5rem] leading-[0.92] font-semibold select-none sm:absolute sm:top-6 sm:right-0 sm:-z-10 sm:mb-0 sm:text-(length:--sign) sm:whitespace-nowrap lg:top-10"
      />

      <h1 id="cover-name" className="arrive text-3xl [--at:0.5] lg:text-4xl">
        {site.name}
      </h1>
      <p className="mt-3 max-w-[21ch] text-[clamp(2.75rem,min(1rem+6.2vw,10.5svh),7rem)] leading-none font-[450] tracking-[-0.03em] sm:min-h-[3lh] sm:max-w-[min(21ch,calc(100%_-_var(--sign)))] lg:mt-6">
        {/*
          One sentence per side of the record: section 6 of design/discoveries.css. The block
          keeps the height of three lines, so the cover does not change size, and the sign
          beside it does not lose its room, when the shorter sentence is shown.
        */}
        <SplitText className="side-a-only block">{t.home.statement}</SplitText>
        <SplitText className="side-b-only block">{t.home.statementB}</SplitText>
      </p>

      <div className="mt-10 grid gap-x-12 gap-y-8 sm:pr-(--sign) lg:grid-cols-[1fr_auto] lg:items-end">
        <p className="arrive max-w-[44ch] text-xl leading-snug [--at:2] lg:text-2xl lg:leading-snug">
          {t.home.lead}
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 lg:min-w-72">
          {t.home.facts.map((fact, index) => (
            <div
              key={fact.label}
              className="arrive col-span-2 grid grid-cols-subgrid items-baseline"
              style={entryAt(FACTS_ENTRY + index * FACTS_STEP)}
            >
              <dt className="small-print text-ink-soft">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
