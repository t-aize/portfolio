/**
 * A made-up market, and the arithmetic of a position: how much to buy so that a wrong guess
 * costs a chosen amount and no more. Pure functions, seeded, so the prerendered chart and the
 * browser draw the same candles.
 */
import { type Random, seeded } from '#/lib/random'

export interface Candle {
  readonly open: number
  readonly high: number
  readonly low: number
  readonly close: number
}

const round = (value: number) => Math.round(value * 100) / 100

/** The candle after a given close. `pull` brings the price back towards a level. */
export function nextCandle(open: number, pull: number, random: Random): Candle {
  const drift = (pull - open) * 0.09
  const close = round(open + drift + (random() - 0.5) * 2.1)
  return {
    open: round(open),
    close,
    high: round(Math.max(open, close) + random() * 0.75),
    low: round(Math.min(open, close) - random() * 0.75),
  }
}

export function market(count: number, seed: number): Candle[] {
  const random = seeded(seed)
  const candles: Candle[] = []
  let open = 97.4
  for (let index = 0; index < count; index += 1) {
    const candle = nextCandle(open, 100 + Math.sin(index / 6.5) * 4, random)
    candles.push(candle)
    open = candle.close
  }
  return candles
}

/** The last candle after one more trade at `price`. */
export function trade(candle: Candle, price: number): Candle {
  const close = round(price)
  return {
    open: candle.open,
    close,
    high: Math.max(candle.high, close),
    low: Math.min(candle.low, close),
  }
}

export interface Position {
  readonly side: 'long' | 'short'
  /** Distance between the entry and the stop. */
  readonly distance: number
  readonly size: number
}

/** Smallest distance to a stop: closer than this, any noise would close the position. */
const TIGHTEST = 0.25

/** A stop under the entry protects a purchase, a stop over it protects a sale. */
export function positionFor(entry: number, stop: number, risk: number): Position {
  const distance = Math.max(Math.abs(entry - stop), TIGHTEST)
  return {
    side: stop <= entry ? 'long' : 'short',
    distance: round(distance),
    size: round(risk / distance),
  }
}
