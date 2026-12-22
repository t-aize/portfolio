/**
 * Fingerprints of a log, each made from its line and from the fingerprint before it: change one
 * line, and every fingerprint from there on changes too. Computed by the browser itself.
 */
export async function fingerprints(lines: readonly string[]): Promise<string[]> {
  const encoder = new TextEncoder()
  const result: string[] = []
  let previous = ''
  for (const line of lines) {
    // Each one needs the one before: this cannot run in parallel.
    // oxlint-disable-next-line no-await-in-loop
    const digest = await crypto.subtle.digest('SHA-256', encoder.encode(previous + line))
    previous = Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('')
    result.push(previous)
  }
  return result
}

/** First place where two lists differ, or -1. */
export function firstBreak(sealed: readonly string[], current: readonly string[]): number {
  return current.findIndex((print, index) => print !== sealed[index])
}
