/**
 * The architecture of a project, as boxes and what travels between them.
 *
 * It is laid out by CSS and not drawn as a picture: the text keeps its size on a phone, can be
 * selected, and is read in order by a screen reader. Rows go from the visitor down to the
 * storage. Between two rows, each column holds at most one link, so a line never crosses
 * another and its direction is a single arrow head.
 */
import { ChevronDown, ChevronUp } from 'lucide-react'

import type { Diagram as DiagramData, DiagramLink, DiagramNode } from '#/content/schema'
import { useTranslation } from '#/hooks/use-locale'

export function Diagram({ rows }: { readonly rows: DiagramData }) {
  return (
    <div className="grid max-w-[46rem] grid-cols-2 gap-x-4 sm:gap-x-8">
      {rows.map(({ nodes, links }) => (
        <div key={nodes[0].name.en} className="col-span-2 grid grid-cols-subgrid">
          {nodes.map((node) => (
            <Box key={node.name.en} node={node} wide={nodes.length === 1} />
          ))}
          {links?.map((link, column) =>
            link === undefined ? null : (
              <Link key={link.label.en} link={link} column={column === 0 ? 1 : 2} />
            ),
          )}
        </div>
      ))}
    </div>
  )
}

function Box({ node, wide }: { readonly node: DiagramNode; readonly wide: boolean }) {
  const { locale } = useTranslation()

  return (
    <p className={`drawn-box px-4 py-3 sm:px-5 ${wide ? 'col-span-2' : ''}`}>
      <span className="block text-xl leading-tight font-[550]">{node.name[locale]}</span>
      <span className="text-ink-soft mt-1 block text-base leading-snug">{node.detail[locale]}</span>
    </p>
  )
}

interface LinkProps {
  readonly link: DiagramLink
  /** One-based, as CSS grid counts. */
  readonly column: 1 | 2
}

/** What travels between two rows: a line with its arrow head, and its name on the right. */
function Link({ link, column }: LinkProps) {
  const { locale } = useTranslation()
  const Head = link.to === 'down' ? ChevronDown : ChevronUp

  return (
    <p
      className="text-accent relative flex min-h-14 items-center py-2 pl-11 text-base leading-tight italic sm:pl-13"
      style={{ gridColumn: column }}
    >
      <span aria-hidden="true" className="absolute inset-y-0.5 left-6 w-px bg-current sm:left-8" />
      <Head
        className={`absolute left-6 size-4 -translate-x-[7.5px] sm:left-8 ${link.to === 'down' ? '-bottom-[3px]' : '-top-[3px]'}`}
        strokeWidth={2}
      />
      {link.label[locale]}
    </p>
  )
}
