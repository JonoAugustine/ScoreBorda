import { BordaIterable } from "./FCBIterable"

/** How a phone lays the two choices out. Wider screens are always side by side. */
export type PairLayout = "stacked" | "side"

export type Round<T> = {
  iterable: BordaIterable<T>
  /** The two choices, in the order they appear on screen. */
  pair: [T, T]
  layout: PairLayout
  /** Which pair this is, counting from 1. */
  number: number
  total: number
}

const coinFlip = () => Math.random() < 0.5

/**
 * Moves to the next pair. BordaIterable keeps one item in the same slot for
 * several pairs in a row, so each pair flips its own order, and phones flip
 * between stacked and side by side. No choice gains from where it sits.
 */
export function nextPair<T>(iterable: BordaIterable<T>): Round<T> {
  const [a, b] = iterable.step()
  return {
    iterable,
    pair: coinFlip() ? [a, b] : [b, a],
    layout: coinFlip() ? "stacked" : "side",
    number: iterable.totalSteps - iterable.stepsRemaining,
    total: iterable.totalSteps,
  }
}

/** Shuffles the items and takes the first pair. */
export function startRound<T>(items: T[]): Round<T> {
  return nextPair(new BordaIterable(items, true))
}
