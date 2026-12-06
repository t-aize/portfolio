/**
 * What the site remembers of a visitor, kept in their own browser.
 *
 * One thing on the site rewards looking closely: a card that fills as the records are opened,
 * and a hidden track that shows once the card is full. It needs a memory, and the site has no
 * server, so it lives in `localStorage`: one small JSON object holding the records already
 * opened, never sent anywhere. The colophon and the legal notice say so.
 *
 * An earlier version also counted visits (to print "first play" at the bottom of the page and
 * to age the paper of the records). Both were removed with the drawing they belonged to, and
 * the counter went with them: a site should not remember more than it uses. A memory written
 * by that version is still read, and its extra fields are simply dropped.
 *
 * The memory is an external store, like the side of the record (`side-flip/side-store.ts`):
 * React subscribes to it, the prerendered HTML is rendered with the empty memory, and the real
 * one arrives after hydration. Everything it unlocks is therefore an addition to a page that
 * is complete without it.
 *
 * When storage is unavailable (private mode, blocked site data), the memory lasts as long as
 * the page: things still answer, they are just forgotten on the next visit.
 */
import { useSyncExternalStore } from 'react'

/** Key of the memory in `localStorage`. */
export const MEMORY_KEY = 'memory'

export interface Memory {
  /** Slugs of the records that have been opened at least once. */
  readonly opened: readonly string[]
}

export const EMPTY_MEMORY: Memory = { opened: [] }

/**
 * Version of the stored shape. A memory written by another version is dropped rather than
 * guessed at: it is a list of opened records, nothing worth migrating.
 */
export const MEMORY_VERSION = 1

/** Limits of what is read back. Nothing the site writes comes close to them. */
const MAX_LENGTH = 4096
const MAX_OPENED = 32
const SLUG = /^[a-z0-9-]{1,64}$/u

/** A memory as it is written to storage: the memory, and the version of its shape. */
export function serializeMemory(memory: Memory): string {
  return JSON.stringify({ v: MEMORY_VERSION, opened: memory.opened })
}

/**
 * Reads a stored memory. Storage is outside the program: someone may have edited it, another
 * script of the same origin may have written to it, or an older version of the site may have
 * left another shape. So it is treated like any input: bounded in size, checked field by
 * field, and whatever does not fit is dropped. Nothing read here is ever put in the page as
 * markup: the values are identifiers compared with known ones.
 */
export function parseMemory(raw: string | null): Memory {
  if (raw === null || raw.length > MAX_LENGTH) return EMPTY_MEMORY
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return EMPTY_MEMORY
  }
  if (typeof value !== 'object' || value === null) return EMPTY_MEMORY
  if (!('v' in value) || value.v !== MEMORY_VERSION) return EMPTY_MEMORY

  const opened = 'opened' in value && Array.isArray(value.opened) ? value.opened : []
  return {
    opened: opened
      .filter((slug): slug is string => typeof slug === 'string' && SLUG.test(slug))
      .slice(0, MAX_OPENED),
  }
}

/** A record added to the opened ones, once. Returns the same memory when nothing changes. */
export function withOpened(memory: Memory, slug: string): Memory {
  return memory.opened.includes(slug) ? memory : { opened: [...memory.opened, slug] }
}

/** Whether every record of a list has been opened: what fills the card. */
export function hasOpenedAll(memory: Memory, slugs: readonly string[]): boolean {
  return slugs.every((slug) => memory.opened.includes(slug))
}

let current: Memory | undefined
const listeners = new Set<() => void>()

/** The memory as it is now, read from storage the first time. */
export function readMemory(): Memory {
  if (current !== undefined) return current
  let raw: string | null = null
  try {
    raw = localStorage.getItem(MEMORY_KEY)
  } catch {
    // No storage: start from an empty memory, kept for this page only.
  }
  current = parseMemory(raw)
  return current
}

function commit(next: Memory): void {
  if (next === current) return
  current = next
  try {
    localStorage.setItem(MEMORY_KEY, serializeMemory(next))
  } catch {
    // Not remembered beyond this page: see the note at the top.
  }
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function serverMemory(): Memory {
  return EMPTY_MEMORY
}

/** The memory, kept in sync. Empty while prerendering and until hydration. */
export function useMemory(): Memory {
  return useSyncExternalStore(subscribe, readMemory, serverMemory)
}

/** Remembers that a record has been opened. */
export function recordOpened(slug: string): void {
  commit(withOpened(readMemory(), slug))
}

/** Forgets the copy held in memory, so the next read comes from storage. For tests. */
export function forgetMemory(): void {
  current = undefined
}
