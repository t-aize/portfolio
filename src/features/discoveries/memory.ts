/**
 * What the site remembers of a visitor, kept in their own browser.
 *
 * A few things on the site reward coming back and looking closely: a count of visits, a card
 * that fills as records are opened, a record that only shows once the card is full. They need
 * a memory, and the site has no server, so it lives in `localStorage`: one small JSON object,
 * never sent anywhere. The colophon and the legal notice say so.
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
/** Session flag: this visit has already been counted. */
export const PLAYED_KEY = 'played'

export interface Memory {
  /** Number of visits, counted once per browser session. */
  readonly plays: number
  /** Day of the current visit, `YYYY-MM-DD`. */
  readonly last: string | undefined
  /** Day of the visit before this one: what "last time" means on the page. */
  readonly previous: string | undefined
  /** Slugs of the records that have been opened at least once. */
  readonly opened: readonly string[]
}

export const EMPTY_MEMORY: Memory = {
  plays: 0,
  last: undefined,
  previous: undefined,
  opened: [],
}

const DAY = /^\d{4}-\d{2}-\d{2}$/u

function dayOrNothing(value: unknown): string | undefined {
  return typeof value === 'string' && DAY.test(value) ? value : undefined
}

/**
 * Version of the stored shape. A memory written by another version is dropped rather than
 * guessed at: it is a counter and a list of opened records, nothing worth migrating.
 */
export const MEMORY_VERSION = 1

/** Limits of what is read back. Nothing the site writes comes close to them. */
const MAX_LENGTH = 4096
const MAX_PLAYS = 99_999
const MAX_OPENED = 32
const SLUG = /^[a-z0-9-]{1,64}$/u

/** A memory as it is written to storage: the memory, and the version of its shape. */
export function serializeMemory(memory: Memory): string {
  return JSON.stringify({ v: MEMORY_VERSION, ...memory })
}

/**
 * Reads a stored memory. Storage is outside the program: someone may have edited it, another
 * script of the same origin may have written to it, or an older version of the site may have
 * left another shape. So it is treated like any input: bounded in size, checked field by
 * field, and whatever does not fit is dropped. Nothing read here is ever put in the page as
 * markup: the values are a number, two dates and identifiers compared with known ones.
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

  const plays = 'plays' in value && typeof value.plays === 'number' ? value.plays : 0
  const opened = 'opened' in value && Array.isArray(value.opened) ? value.opened : []
  return {
    plays: Number.isInteger(plays) && plays > 0 ? Math.min(plays, MAX_PLAYS) : 0,
    last: 'last' in value ? dayOrNothing(value.last) : undefined,
    previous: 'previous' in value ? dayOrNothing(value.previous) : undefined,
    opened: opened
      .filter((slug): slug is string => typeof slug === 'string' && SLUG.test(slug))
      .slice(0, MAX_OPENED),
  }
}

/** The local day of a date, as `YYYY-MM-DD`. Local, because "yesterday" is the visitor's. */
export function dayOf(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

const MS_PER_DAY = 86_400_000

/** Whole days from one `YYYY-MM-DD` to another. Counted in UTC so clock changes cannot skew it. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MS_PER_DAY)
}

/** A visit added to a memory: one more play, and the previous day pushed back. */
export function withPlay(memory: Memory, today: string): Memory {
  return { ...memory, plays: memory.plays + 1, previous: memory.last, last: today }
}

/** A record added to the opened ones, once. Returns the same memory when nothing changes. */
export function withOpened(memory: Memory, slug: string): Memory {
  return memory.opened.includes(slug) ? memory : { ...memory, opened: [...memory.opened, slug] }
}

/** Whether every record of a list has been opened: what fills the card. */
export function hasOpenedAll(memory: Memory, slugs: readonly string[]): boolean {
  return slugs.every((slug) => memory.opened.includes(slug))
}

/** Visits after which the paper of the records starts to show its age, level by level. */
export const WEAR_STEPS = [3, 7, 15] as const

/** How worn the records are, from 0 (new) to 3: one level per step of `WEAR_STEPS` reached. */
export function wearLevel(plays: number): number {
  return WEAR_STEPS.filter((step) => plays >= step).length
}

let current: Memory | undefined
const listeners = new Set<() => void>()

function load(): Memory {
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
  return useSyncExternalStore(subscribe, load, serverMemory)
}

/** Counts this visit, once per browser session. */
export function recordPlay(today: string = dayOf(new Date())): void {
  try {
    // Counted once per tab session. A session whose count was lost (storage cleared, or a
    // memory of an older shape dropped) counts again: a visit in progress is at least one.
    if (sessionStorage.getItem(PLAYED_KEY) !== null && load().plays > 0) return
    sessionStorage.setItem(PLAYED_KEY, '1')
  } catch {
    // Without session storage every page view would count: count none after the first.
    if (current !== undefined && current.plays > 0) return
  }
  commit(withPlay(load(), today))
}

/** Remembers that a record has been opened. */
export function recordOpened(slug: string): void {
  commit(withOpened(load(), slug))
}

/** Forgets the copy held in memory, so the next read comes from storage. For tests. */
export function forgetMemory(): void {
  current = undefined
}
