/**
 * Minimal types for `subset-font`, which ships none. Only the calls made by
 * `scripts/subset-fonts.ts` and `scripts/cv-pdf.ts` are described.
 */
declare module 'subset-font' {
  interface SubsetOptions {
    /** Output container. Defaults to the input's format. */
    targetFormat?: 'sfnt' | 'woff' | 'woff2' | 'truetype'
    /** Pins axes of a variable font: `{ wght: 450 }` gives the static face of that weight. */
    variationAxes?: Readonly<Record<string, number>>
  }

  /** Returns a copy of `font` holding only the glyphs needed to render `text`. */
  export default function subsetFont(
    font: Buffer,
    text: string,
    options?: SubsetOptions,
  ): Promise<Buffer>
}
