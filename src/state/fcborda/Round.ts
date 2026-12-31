import { BordaIterable, shuffleArray } from "./FCBIterable"

/** How a phone lays the two choices out. Wider screens are always side by side. */
export type PairLayout = "stacked" | "side"

/**
 * One pass through every pair of a list. Plain data, so a borda can be saved
 * between any two choices and carry on from the same pair.
 */
export type Round = {
  /** The names being compared, in shuffled order. */
  order: string[]
  /** Which pair is on screen, counting from 1. */
  number: number
  /** Whether the pair is shown in reverse. */
  isFlipped: boolean
  layout: PairLayout
  /** Which feature is being scored. Always 0 while calibrating. */
  featureIndex: number
}

const coinFlip = () => Math.random() < 0.5

/**
 * BordaIterable keeps one item in the same slot for several pairs in a row, so
 * each pair flips its own order, and phones flip between stacked and side by
 * side. No choice gains from where it sits.
 */
const flips = () => ({
  isFlipped: coinFlip(),
  layout: coinFlip() ? ("stacked" as const) : ("side" as const),
})

/** Shuffles the items and takes the first pair. */
export function startRound(items: { name: string }[], featureIndex = 0): Round {
  const order = shuffleArray(items.map((item) => item.name))
  return { order, number: 1, featureIndex, ...flips() }
}

/** Moves to the next pair. */
export function nextPair(round: Round): Round {
  return { ...round, number: round.number + 1, ...flips() }
}

/** The names on screen, in the order they appear, and how many pairs there are. */
export function currentPair({ order, number, isFlipped }: Round) {
  const pairs = new BordaIterable(order)
  let [a, b] = pairs.step()
  for (let i = 1; i < number; i++) [a, b] = pairs.step()
  return {
    pair: (isFlipped ? [b, a] : [a, b]) as [string, string],
    total: pairs.totalSteps,
    isLast: !pairs.hasNext,
  }
}
