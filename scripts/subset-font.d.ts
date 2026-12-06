/**
 * Minimal types for `subset-font`, which ships none. Only the call made by
 * `scripts/subset-fonts.ts` is described.
 */
declare module 'subset-font' {
  interface SubsetOptions {
    /** Output container. Defaults to the input's format. */
    targetFormat?: 'sfnt' | 'woff' | 'woff2' | 'truetype'
  }

  /** Returns a copy of `font` holding only the glyphs needed to render `text`. */
  export default function subsetFont(
    font: Buffer,
    text: string,
    options?: SubsetOptions,
  ): Promise<Buffer>
}
