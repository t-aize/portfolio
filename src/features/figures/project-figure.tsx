/** The figure of a project, from its slug. */
import type { ReactNode } from 'react'

import { BorningFigure } from './borning'
import { CvaultFigure } from './cvault'
import { OdmFigure } from './odm'
import { OrderFigure } from './order'
import { PortfolioFigure } from './portfolio'
import { WyckFigure } from './wyck'

const FIGURES: Readonly<Record<string, () => ReactNode>> = {
  wyck: WyckFigure,
  odm: OdmFigure,
  cvault: CvaultFigure,
  portfolio: PortfolioFigure,
  all4sport: OrderFigure,
  'borning-challenge': BorningFigure,
}

export function ProjectFigure({ slug }: { readonly slug: string }) {
  const Figure = FIGURES[slug]
  return Figure === undefined ? null : <Figure />
}
