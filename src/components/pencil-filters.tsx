/**
 * The trembling of a line drawn by hand.
 *
 * In a hand-made cartoon each picture is drawn again, and no two drawings are quite the same:
 * the lines tremble even when nothing moves. Three filters push the lines of a drawing around by
 * less than two pixels, each in its own way, and the stylesheet goes from one to the next while
 * a drawing is alive (`.boils` in `design/objects.css`).
 *
 * They are defined once, in the frame of the site, because a filter is found by its id.
 */
const SEEDS = [2, 5, 9] as const

export function PencilFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        {SEEDS.map((seed, index) => (
          <filter key={seed} id={`boil-${index + 1}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed={seed} />
            <feDisplacementMap
              in="SourceGraphic"
              scale="2.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        ))}
      </defs>
    </svg>
  )
}
